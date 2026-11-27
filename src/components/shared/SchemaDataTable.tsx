import { Button, Card, Input, Popconfirm, Select, Space, Table } from 'antd'
import type { TableColumnsType, TableProps } from 'antd'
import type { ReactNode } from 'react'

export interface FilterConfig {
  key: string
  label: string
  options: Array<{ label: string; value: string }>
}

export interface SchemaDataTableProps<T extends { id: string }> {
  columns: TableColumnsType<T>
  data: T[]
  total: number
  page: number
  pageSize: number
  loading?: boolean
  onPageChange: (page: number, pageSize: number) => void
  keyword: string
  onKeywordChange: (value: string) => void
  searchPlaceholder?: string
  filters?: FilterConfig[]
  filterValues?: Record<string, string | undefined>
  onFilterChange?: (key: string, value: string | undefined) => void
  onResetFilters?: () => void
  toolbarExtra?: ReactNode
  rowActions?: (record: T) => ReactNode
  onEdit?: (record: T) => void
  onDelete?: (record: T) => Promise<void> | void
  expandable?: TableProps<T>['expandable']
}

/** Generic list table: search + enum filters + pagination + standard row actions (edit / confirm-delete / custom). */
export function SchemaDataTable<T extends { id: string }>(props: SchemaDataTableProps<T>) {
  const { columns, data, total, page, pageSize, loading, filters = [], filterValues = {} } = props
  const hasActions = Boolean(props.rowActions || props.onEdit || props.onDelete)

  const actionColumn: TableColumnsType<T> = hasActions
    ? [
        {
          title: '操作',
          key: '__actions',
          fixed: 'right',
          width: 240,
          render: (_: unknown, record: T) => (
            <Space size={0} wrap>
              {props.rowActions?.(record)}
              {props.onEdit && (
                <Button type="link" size="small" onClick={() => props.onEdit?.(record)}>
                  编辑
                </Button>
              )}
              {props.onDelete && (
                <Popconfirm
                  title="确认删除该记录吗？"
                  okText="确认删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => props.onDelete?.(record)}
                >
                  <Button type="link" size="small" danger>
                    删除
                  </Button>
                </Popconfirm>
              )}
            </Space>
          ),
        },
      ]
    : []

  return (
    <Card>
      <Space wrap style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <Space wrap>
          <Input.Search
            allowClear
            placeholder={props.searchPlaceholder ?? '搜索关键词'}
            defaultValue={props.keyword}
            onSearch={(value) => props.onKeywordChange(value)}
            style={{ width: 260 }}
          />
          {filters.map((f) => (
            <Select
              key={f.key}
              allowClear
              placeholder={f.label}
              aria-label={f.label}
              style={{ width: 140 }}
              options={f.options}
              value={filterValues[f.key]}
              onChange={(v) => props.onFilterChange?.(f.key, v)}
            />
          ))}
          {props.onResetFilters && <Button onClick={props.onResetFilters}>重置筛选</Button>}
        </Space>
        {props.toolbarExtra}
      </Space>
      <Table<T>
        rowKey="id"
        loading={loading}
        columns={[...columns, ...actionColumn]}
        dataSource={data}
        expandable={props.expandable}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: props.onPageChange,
        }}
      />
    </Card>
  )
}
