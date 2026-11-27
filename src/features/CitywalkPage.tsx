import { Button, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { ResourceCrudPage } from '@/components/shared/ResourceCrudPage'
import type { FieldConfig } from '@/components/shared/SchemaDrawerForm'
import {
  APPROVAL_LABELS,
  COUNTRY_LABELS,
  ITEM_TYPE_LABELS,
  SPOT_STATUS_LABELS,
  CitywalkSpotInputSchema,
  type CitywalkSpot,
  type CitywalkSpotInput,
} from '@/contracts/citywalk'
import { citywalkService } from '@/services/citywalk-service'

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const columns: TableColumnsType<CitywalkSpot> = [
  { title: '点位名称', dataIndex: 'name', fixed: 'left' },
  { title: '类型', dataIndex: 'item_type', render: (v: keyof typeof ITEM_TYPE_LABELS) => ITEM_TYPE_LABELS[v] },
  {
    title: '国家 / 城市',
    key: 'location',
    render: (_, r) => `${COUNTRY_LABELS[r.country_code]} · ${r.city_name}`,
  },
  { title: '城市地标', dataIndex: 'landmark' },
  { title: '营业时间', dataIndex: 'business_time' },
  { title: '联系方式', dataIndex: 'wxphone' },
  {
    title: '审批',
    dataIndex: 'approval_status',
    render: (v: CitywalkSpot['approval_status']) => (
      <Tag color={v === 'approved' ? 'green' : v === 'pending' ? 'gold' : 'red'}>{APPROVAL_LABELS[v]}</Tag>
    ),
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (v: CitywalkSpot['status']) => <Tag color={v === 'active' ? 'blue' : 'default'}>{SPOT_STATUS_LABELS[v]}</Tag>,
  },
  { title: '认证', dataIndex: 'verified', render: (v: boolean) => (v ? '已认证' : '未认证') },
]

const fields: FieldConfig[] = [
  { name: 'item_type', label: '点位类型', type: 'select', options: toOptions(ITEM_TYPE_LABELS), required: true },
  { name: 'country_code', label: '国家', type: 'select', options: toOptions(COUNTRY_LABELS), required: true },
  { name: 'city_code', label: '城市编码', type: 'text', required: true },
  { name: 'city_name', label: '城市名称', type: 'text', required: true },
  { name: 'name', label: '点位名称', type: 'text', placeholder: '如：静隅自习室-春熙路店', required: true },
  { name: 'landmark', label: '城市地标', type: 'text', required: true },
  { name: 'address', label: '详细地址', type: 'textarea', required: true },
  { name: 'business_time', label: '营业时间', type: 'text', placeholder: '09:00-22:00', required: true },
  { name: 'wxphone', label: '手机 / 微信', type: 'text', required: true },
  { name: 'coord', label: '经纬度', type: 'text', placeholder: '39.9163,116.3972' },
  { name: 'slug', label: '攻略 slug', type: 'text' },
  { name: 'approval_status', label: '审批状态', type: 'select', options: toOptions(APPROVAL_LABELS) },
  { name: 'status', label: '上下架状态', type: 'select', options: toOptions(SPOT_STATUS_LABELS) },
  { name: 'verified', label: '已认证', type: 'switch' },
]

export function CitywalkPage() {
  return (
    <ResourceCrudPage<CitywalkSpot, CitywalkSpotInput>
      title="Citywalk 点位管理"
      subtitle="管理全球城市步行点位（自习室 / 书店 / 博物馆 / 星店）与入驻申请审批。"
      resourceName="点位"
      queryKey="citywalk-spots"
      service={citywalkService}
      columns={columns}
      fields={fields}
      schema={CitywalkSpotInputSchema}
      searchPlaceholder="搜索名称 / 城市 / 地标 / 地址"
      createDefaults={{ country_code: 'CN', item_type: 'studystudio', approval_status: 'approved', status: 'active', verified: false }}
      filters={[
        { key: 'country_code', label: '国家', options: toOptions(COUNTRY_LABELS) },
        { key: 'item_type', label: '类型', options: toOptions(ITEM_TYPE_LABELS) },
        { key: 'approval_status', label: '审批状态', options: toOptions(APPROVAL_LABELS) },
        { key: 'status', label: '上下架', options: toOptions(SPOT_STATUS_LABELS) },
      ]}
      rowActions={(record, refresh) =>
        record.approval_status === 'pending' ? (
          <Button
            type="link"
            size="small"
            onClick={async () => {
              await citywalkService.approve(record.id)
              await refresh()
            }}
          >
            审批通过
          </Button>
        ) : null
      }
    />
  )
}
