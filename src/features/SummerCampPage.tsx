import { Button, Progress, Space, Tag, Typography } from 'antd'
import type { TableColumnsType } from 'antd'
import { ResourceCrudPage } from '@/components/shared/ResourceCrudPage'
import type { FieldConfig } from '@/components/shared/SchemaDrawerForm'
import { SummerCampInputSchema, type SummerCamp, type SummerCampInput } from '@/contracts/summer-camp'
import { summerCampService } from '@/services/summer-camp-service'

const columns: TableColumnsType<SummerCamp> = [
  { title: '活动主题', dataIndex: 'action_title', fixed: 'left', width: 280 },
  { title: '主办方', dataIndex: 'action_corp' },
  { title: '活动时间', dataIndex: 'action_duration_time' },
  { title: '成团规则', dataIndex: 'action_count_type', render: (v: number) => `${v} 人团` },
  {
    title: '阶梯价格',
    dataIndex: 'action_rules',
    render: (rules: SummerCamp['action_rules']) => rules.map((r) => `${r.count}人¥${r.price}`).join(' / '),
  },
  { title: '参与人数', dataIndex: 'participant_count', render: (v: number, r) => `${v} / ${r.action_total_members}` },
  {
    title: '状态',
    dataIndex: 'action_state',
    render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '进行中' : '已结束'}</Tag>,
  },
]

const fields: FieldConfig[] = [
  { name: 'action_title', label: '活动主题', type: 'text', required: true },
  { name: 'action_corp', label: '活动主办方', type: 'text', required: true },
  { name: 'corp_phone', label: '主办方电话', type: 'text', required: true },
  { name: 'action_addr', label: '主办方地址', type: 'text', required: true },
  { name: 'action_duration_time', label: '活动时间', type: 'text', placeholder: '2026-07-10 ～ 2026-07-20', required: true },
  { name: 'action_count_type', label: '几人成团', type: 'number', required: true },
  { name: 'action_total_members', label: '召集总人数', type: 'number', required: true },
  { name: 'action_allow_old_join', label: '允许老生参团', type: 'switch' },
  { name: 'action_state', label: '活动进行中', type: 'switch' },
  { name: 'action_areas', label: '校区 / 营地', type: 'tags', required: true },
  { name: 'action_classes', label: '班型', type: 'tags', required: true },
  { name: 'action_rules', label: '阶梯价格', type: 'price-rules', required: true },
]

function GroupProgress({ camp }: { camp: SummerCamp }) {
  if (camp.groups.length === 0) return <Typography.Text type="secondary">暂无开团记录</Typography.Text>
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {camp.groups.map((g) => {
        const full = g.joined_count >= g.max_count
        return (
          <Space key={g.id} size="large" wrap>
            <span>团长：{g.leader_name}</span>
            <span>手机尾号：{g.phone_tail}</span>
            <Progress
              style={{ width: 200 }}
              percent={Math.min(100, Math.round((g.joined_count * 100) / g.max_count))}
              size="small"
            />
            <Tag color={full ? 'green' : 'orange'}>{full ? '已成团' : '拼团中'}</Tag>
          </Space>
        )
      })}
    </Space>
  )
}

export function SummerCampPage() {
  return (
    <ResourceCrudPage<SummerCamp, SummerCampInput>
      title="夏令营活动管理"
      subtitle="管理夏令营拼团活动、阶梯定价、校区班型，并查看各团拼团进度。"
      resourceName="活动"
      queryKey="summer-camps"
      service={summerCampService}
      columns={columns}
      fields={fields}
      schema={SummerCampInputSchema}
      searchPlaceholder="搜索主题 / 主办方 / 地址"
      createDefaults={{
        action_state: true,
        action_allow_old_join: true,
        action_count_type: 3,
        action_total_members: 50,
        action_areas: [],
        action_classes: [],
        action_rules: [{ count: 1, price: 0 }],
      }}
      filters={[
        {
          key: 'action_state',
          label: '活动状态',
          options: [
            { label: '进行中', value: 'active' },
            { label: '已结束', value: 'ended' },
          ],
        },
      ]}
      expandable={{ expandedRowRender: (record) => <GroupProgress camp={record} /> }}
      rowActions={(record, refresh) => (
        <Button
          type="link"
          size="small"
          onClick={async () => {
            await summerCampService.toggleState(record.id)
            await refresh()
          }}
        >
          {record.action_state ? '结束活动' : '重新开启'}
        </Button>
      )}
    />
  )
}
