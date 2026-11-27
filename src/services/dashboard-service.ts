import type { DashboardSummary } from '@/contracts/common'
import { request } from './http-client'

export const dashboardService = {
  summary: () => request<DashboardSummary>('GET', '/dashboard/summary'),
}

export const mockControlService = {
  reset: () => request<null>('POST', '/mock/reset').then(() => undefined),
}
