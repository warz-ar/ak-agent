import { z } from 'zod'

export const ApiEnvelopeSchema = <T extends z.ZodTypeAny>(data: T) =>
  z.object({ code: z.number(), message: z.string(), data: data })

export interface ApiEnvelope<T> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface DashboardSummary {
  citywalkTotal: number
  citywalkPending: number
  campActive: number
  campParticipants: number
}
