import type { ApiEnvelope, DashboardSummary, PaginatedData } from '../src/contracts/common'
import { CitywalkSpotInputSchema, type CitywalkSpot } from '../src/contracts/citywalk'
import { SummerCampInputSchema, type SummerCamp } from '../src/contracts/summer-camp'
import citywalkSeed from './seeds/citywalk-spots.json'
import campSeed from './seeds/summer-camps.json'

export interface MockDb {
  citywalk: CitywalkSpot[]
  camps: SummerCamp[]
}

export interface MockStore {
  load(): MockDb
  save(db: MockDb): void
}

export interface MockResponse {
  status: number
  body: ApiEnvelope<unknown>
}

export const API_PREFIX = '/api/v1'

export function createSeedDb(): MockDb {
  return JSON.parse(JSON.stringify({ citywalk: citywalkSeed, camps: campSeed })) as MockDb
}

export function createMemoryStore(initial: MockDb = createSeedDb()): MockStore {
  let db = initial
  return {
    load: () => db,
    save: (next) => {
      db = next
    },
  }
}

const ok = (data: unknown): MockResponse => ({ status: 200, body: { code: 0, message: 'ok', data } })
const fail = (status: number, message: string): MockResponse => ({
  status,
  body: { code: status, message, data: null },
})

function paginate<T>(rows: T[], query: URLSearchParams): PaginatedData<T> {
  const page = Math.max(1, Number(query.get('page')) || 1)
  const pageSize = Math.max(1, Number(query.get('pageSize')) || 10)
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length, page, pageSize }
}

function matches(keyword: string | null, ...fields: string[]): boolean {
  if (!keyword) return true
  const k = keyword.trim().toLowerCase()
  return fields.some((f) => f.toLowerCase().includes(k))
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function issues(error: { issues: { path: (string | number)[]; message: string }[] }): string {
  return error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
}

export function createMockRouter(store: MockStore) {
  function handle(method: string, pathname: string, query: URLSearchParams, body: unknown): MockResponse {
    if (!pathname.startsWith(API_PREFIX)) return fail(404, 'Not found')
    const path = pathname.slice(API_PREFIX.length).replace(/\/+$/, '')
    const seg = path.split('/').filter(Boolean)
    const db = store.load()
    const now = new Date().toISOString()

    if (method === 'POST' && path === '/mock/reset') {
      store.save(createSeedDb())
      return ok(null)
    }

    if (method === 'GET' && path === '/dashboard/summary') {
      const summary: DashboardSummary = {
        citywalkTotal: db.citywalk.length,
        citywalkPending: db.citywalk.filter((s) => s.approval_status === 'pending').length,
        campActive: db.camps.filter((c) => c.action_state).length,
        campParticipants: db.camps.reduce((sum, c) => sum + c.participant_count, 0),
      }
      return ok(summary)
    }

    if (seg[0] === 'citywalk' && seg[1] === 'spots') {
      const id = seg[2]
      if (!id && method === 'GET') {
        const rows = db.citywalk.filter(
          (s) =>
            matches(query.get('keyword'), s.name, s.city_name, s.landmark, s.address) &&
            (!query.get('country_code') || s.country_code === query.get('country_code')) &&
            (!query.get('item_type') || s.item_type === query.get('item_type')) &&
            (!query.get('status') || s.status === query.get('status')) &&
            (!query.get('approval_status') || s.approval_status === query.get('approval_status')),
        )
        return ok(paginate(rows, query))
      }
      if (!id && method === 'POST') {
        const parsed = CitywalkSpotInputSchema.safeParse(body)
        if (!parsed.success) return fail(400, issues(parsed.error))
        const spot: CitywalkSpot = { ...parsed.data, id: newId('cw'), updated_at: now }
        store.save({ ...db, citywalk: [spot, ...db.citywalk] })
        return ok(spot)
      }
      const index = db.citywalk.findIndex((s) => s.id === id)
      if (id && index < 0) return fail(404, `Spot ${id} not found`)
      if (id && method === 'PUT') {
        const parsed = CitywalkSpotInputSchema.safeParse(body)
        if (!parsed.success) return fail(400, issues(parsed.error))
        const spot: CitywalkSpot = { ...parsed.data, id, updated_at: now }
        store.save({ ...db, citywalk: db.citywalk.map((s, i) => (i === index ? spot : s)) })
        return ok(spot)
      }
      if (id && method === 'PATCH' && seg[3] === 'approve') {
        const spot: CitywalkSpot = {
          ...db.citywalk[index],
          approval_status: 'approved',
          verified: true,
          status: 'active',
          updated_at: now,
        }
        store.save({ ...db, citywalk: db.citywalk.map((s, i) => (i === index ? spot : s)) })
        return ok(spot)
      }
      if (id && method === 'DELETE') {
        store.save({ ...db, citywalk: db.citywalk.filter((s) => s.id !== id) })
        return ok(null)
      }
    }

    if (seg[0] === 'summer-camps') {
      const id = seg[1]
      if (!id && method === 'GET') {
        const state = query.get('action_state')
        const rows = db.camps.filter(
          (c) =>
            matches(query.get('keyword'), c.action_title, c.action_corp, c.action_addr) &&
            (!state || state === 'all' || (state === 'active' ? c.action_state : !c.action_state)),
        )
        return ok(paginate(rows, query))
      }
      if (!id && method === 'POST') {
        const parsed = SummerCampInputSchema.safeParse(body)
        if (!parsed.success) return fail(400, issues(parsed.error))
        const camp: SummerCamp = {
          ...parsed.data,
          id: newId('sc'),
          participant_count: 0,
          new_member_count: 0,
          groups: [],
          updated_at: now,
        }
        store.save({ ...db, camps: [camp, ...db.camps] })
        return ok(camp)
      }
      const index = db.camps.findIndex((c) => c.id === id)
      if (id && index < 0) return fail(404, `Summer camp ${id} not found`)
      if (id && method === 'PUT') {
        const parsed = SummerCampInputSchema.safeParse(body)
        if (!parsed.success) return fail(400, issues(parsed.error))
        const camp: SummerCamp = { ...db.camps[index], ...parsed.data, updated_at: now }
        store.save({ ...db, camps: db.camps.map((c, i) => (i === index ? camp : c)) })
        return ok(camp)
      }
      if (id && method === 'PATCH' && seg[2] === 'state') {
        const camp: SummerCamp = { ...db.camps[index], action_state: !db.camps[index].action_state, updated_at: now }
        store.save({ ...db, camps: db.camps.map((c, i) => (i === index ? camp : c)) })
        return ok(camp)
      }
      if (id && method === 'DELETE') {
        store.save({ ...db, camps: db.camps.filter((c) => c.id !== id) })
        return ok(null)
      }
    }

    return fail(404, `No mock route for ${method} ${pathname}`)
  }

  return { handle }
}
