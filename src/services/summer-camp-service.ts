import type { PaginatedData } from '@/contracts/common'
import type { SummerCamp, SummerCampInput, SummerCampListQuery } from '@/contracts/summer-camp'
import { request } from './http-client'

export const summerCampService = {
  list: (q: SummerCampListQuery) => request<PaginatedData<SummerCamp>>('GET', '/summer-camps', { query: { ...q } }),
  create: (input: SummerCampInput) => request<SummerCamp>('POST', '/summer-camps', { body: input }),
  update: (id: string, input: SummerCampInput) => request<SummerCamp>('PUT', `/summer-camps/${id}`, { body: input }),
  remove: (id: string) => request<null>('DELETE', `/summer-camps/${id}`).then(() => undefined),
  toggleState: (id: string) => request<SummerCamp>('PATCH', `/summer-camps/${id}/state`),
}
