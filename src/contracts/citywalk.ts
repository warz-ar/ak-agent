import { z } from 'zod'

export const CitywalkItemTypeSchema = z.enum(['studystudio', 'bookstore', 'museum', 'starshop'])
export const CountryCodeSchema = z.enum(['CN', 'AE', 'TH', 'LK', 'CA', 'US'])
export const ApprovalStatusSchema = z.enum(['approved', 'pending', 'rejected'])
export const SpotStatusSchema = z.enum(['active', 'disabled'])

export const ITEM_TYPE_LABELS: Record<z.infer<typeof CitywalkItemTypeSchema>, string> = {
  studystudio: '自习室',
  bookstore: '独立书店',
  museum: '博物馆',
  starshop: '城市星店',
}
export const COUNTRY_LABELS: Record<z.infer<typeof CountryCodeSchema>, string> = {
  CN: '中国',
  AE: '阿联酋',
  TH: '泰国',
  LK: '斯里兰卡',
  CA: '加拿大',
  US: '美国',
}
export const APPROVAL_LABELS: Record<z.infer<typeof ApprovalStatusSchema>, string> = {
  approved: '已通过',
  pending: '审批中',
  rejected: '已拒绝',
}
export const SPOT_STATUS_LABELS: Record<z.infer<typeof SpotStatusSchema>, string> = {
  active: '启用',
  disabled: '禁用',
}

export const CitywalkSpotInputSchema = z.object({
  item_type: CitywalkItemTypeSchema,
  country_code: CountryCodeSchema,
  city_code: z.string().min(1, '请输入城市编码'),
  city_name: z.string().min(1, '请输入城市名称'),
  name: z.string().min(2, '请输入点位名称'),
  landmark: z.string().min(1, '请输入城市地标或简介'),
  address: z.string().min(2, '请输入详细地址'),
  business_time: z.string().min(1, '请输入营业时间'),
  wxphone: z.string().min(3, '请输入联系电话或微信'),
  coord: z.string().default(''),
  slug: z.string().default(''),
  verified: z.boolean().default(false),
  approval_status: ApprovalStatusSchema.default('approved'),
  status: SpotStatusSchema.default('active'),
})

export const CitywalkSpotSchema = CitywalkSpotInputSchema.extend({
  id: z.string(),
  updated_at: z.string(),
})

export type CitywalkSpot = z.infer<typeof CitywalkSpotSchema>
export type CitywalkSpotInput = z.infer<typeof CitywalkSpotInputSchema>

export interface CitywalkListQuery {
  keyword?: string
  country_code?: string
  item_type?: string
  status?: string
  approval_status?: string
  page?: number
  pageSize?: number
}
