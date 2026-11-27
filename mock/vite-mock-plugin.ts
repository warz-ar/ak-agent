import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { API_PREFIX, createMockRouter, createSeedDb, type MockDb, type MockStore } from './mock-engine'

function createFileStore(file: string): MockStore {
  const load = (): MockDb => {
    if (!fs.existsSync(file)) {
      const seed = createSeedDb()
      fs.writeFileSync(file, JSON.stringify(seed, null, 2))
      return seed
    }
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as MockDb
  }
  return { load, save: (db) => fs.writeFileSync(file, JSON.stringify(db, null, 2)) }
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => chunks.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8')
      try {
        resolve(raw ? JSON.parse(raw) : undefined)
      } catch {
        resolve(undefined)
      }
    })
  })
}

/** Serves /api/v1/* from mock/seeds in `vite dev` and `vite preview`; state persists in mock/.runtime-db.json. */
export function mockApiPlugin(): Plugin {
  const router = createMockRouter(createFileStore(fileURLToPath(new URL('./.runtime-db.json', import.meta.url))))
  const middleware = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!req.url || !req.url.startsWith(API_PREFIX)) return next()
    const url = new URL(req.url, 'http://localhost')
    const body = await readBody(req)
    const { status, body: payload } = router.handle(req.method ?? 'GET', url.pathname, url.searchParams, body)
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(payload))
  }
  return {
    name: 'ak-agent-mock-api',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}
