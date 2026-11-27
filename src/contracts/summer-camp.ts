import { z } from 'zod'

export const PriceRuleSchema = z.object({
  count: z.coerce.number().int().min(1, '成团人数至少为1'),
  price: z.coerce.number().min(0, '价格不能为负数'),
})

export const CampGroupSchema = z.object({
  id: z.string(),
  leader_name: z.string(),
  phone_tail: z.string(),
  joined_count: z.number().int().min(0),
  max_count: z.number().int().min(1),
})

export const SummerCampInputSchema = z.object({
  action_title: z.string().min(2, '请输入活动主题'),
  action_corp: z.string().min(2, '请输入主办方名称'),
  corp_phone: z.string().min(5, '请输入主办方电话'),
  action_addr: z.string().min(2, '请输入营地或校区地址'),
  action_duration_time: z.string().min(3, '请输入活动起止时间'),
  action_count_type: z.coerce.number().int().min(1, '请输入几人成团'),
  action_total_members: z.coerce.number().int().min(1, '请输入召集总人数'),
  action_allow_old_join: z.boolean().default(true),
  action_state: z.boolean().default(true),
  action_areas: z.array(z.string().min(1)).min(1, '至少配置一个校区/营地'),
  action_classes: z.array(z.string().min(1)).min(1, '至少配置一个班型'),
  action_rules: z.array(PriceRuleSchema).min(1, '至少配置一档阶梯价格'),
})

export const SummerCampSchema = SummerCampInputSchema.extend({
  id: z.string(),
  participant_count: z.number().int().min(0).default(0),
  new_member_count: z.number().int().min(0).default(0),
  groups: z.array(CampGroupSchema).default([]),
  updated_at: z.string(),
})

export type PriceRule = z.infer<typeof PriceRuleSchema>
export type CampGroup = z.infer<typeof CampGroupSchema>
export type SummerCamp = z.infer<typeof SummerCampSchema>
export type SummerCampInput = z.infer<typeof SummerCampInputSchema>

export interface SummerCampListQuery {
  keyword?: string
  action_state?: 'all' | 'active' | 'ended'
  page?: number
  pageSize?: number
}
