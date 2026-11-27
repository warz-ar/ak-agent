import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Repo root, independent of process.cwd() (Antigravity runs hooks from .agents/, Claude Code from the repo root). */
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export function readStdinJson() {
  if (process.stdin.isTTY) return {}
  try {
    const raw = fs.readFileSync(0, 'utf8').trim()
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

/** Antigravity payloads use camelCase (`hookEventName`); Claude Code uses snake_case (`hook_event_name`). */
export function isAntigravity(payload) {
  return typeof payload?.hookEventName === 'string'
}

export function emit(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`)
}

export function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, exts, out)
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full)
  }
  return out
}
