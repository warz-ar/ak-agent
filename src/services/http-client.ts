import type { ApiEnvelope } from '@/contracts/common'

export const apiMode: 'mock' | 'remote' = import.meta.env.VITE_API_MODE === 'remote' ? 'remote' : 'mock'
const BASE: string = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

type Query = Record<string, string | number | boolean | undefined | null>

export class ApiError extends Error {
  constructor(
    message: string,
    public code: number,
  ) {
    super(message)
  }
}

function buildUrl(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
  })
  const qs = params.toString()
  return `${BASE}${path}${qs ? `?${qs}` : ''}`
}

export async function request<T>(method: string, path: string, opts: { query?: Query; body?: unknown } = {}): Promise<T> {
  const res = await fetch(buildUrl(path, opts.query), {
    method,
    headers: opts.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  })
  const json = (await res.json()) as ApiEnvelope<T>
  if (!res.ok || json.code !== 0) throw new ApiError(json.message || `HTTP ${res.status}`, json.code ?? res.status)
  return json.data
}
