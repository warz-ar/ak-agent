import type { PaginatedData } from '@/contracts/common'
import type { CitywalkListQuery, CitywalkSpot, CitywalkSpotInput } from '@/contracts/citywalk'
import { request } from './http-client'

export const citywalkService = {
  list: (q: CitywalkListQuery) => request<PaginatedData<CitywalkSpot>>('GET', '/citywalk/spots', { query: { ...q } }),
  create: (input: CitywalkSpotInput) => request<CitywalkSpot>('POST', '/citywalk/spots', { body: input }),
  update: (id: string, input: CitywalkSpotInput) => request<CitywalkSpot>('PUT', `/citywalk/spots/${id}`, { body: input }),
  remove: (id: string) => request<null>('DELETE', `/citywalk/spots/${id}`).then(() => undefined),
  approve: (id: string) => request<CitywalkSpot>('PATCH', `/citywalk/spots/${id}/approve`),
}
