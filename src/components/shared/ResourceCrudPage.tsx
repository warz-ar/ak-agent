import { PlusOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Typography } from 'antd'
import type { TableColumnsType, TableProps } from 'antd'
import { useState, type ReactNode } from 'react'
import type { z } from 'zod'
import type { PaginatedData } from '@/contracts/common'
import { SchemaDataTable, type FilterConfig } from './SchemaDataTable'
import { SchemaDrawerForm, type FieldConfig } from './SchemaDrawerForm'

export interface CrudService<T, TInput> {
  list: (query: Record<string, string | number | undefined>) => Promise<PaginatedData<T>>
  create: (input: TInput) => Promise<unknown>
  update: (id: string, input: TInput) => Promise<unknown>
  remove: (id: string) => Promise<void>
}

export interface ResourceCrudPageProps<T extends { id: string }, TInput> {
  title: string
  subtitle?: string
  resourceName: string
  queryKey: string
  service: CrudService<T, TInput>
  columns: TableColumnsType<T>
  filters?: FilterConfig[]
  fields: FieldConfig[]
  schema: z.ZodType<TInput, z.ZodTypeDef, unknown>
  createDefaults?: Record<string, unknown>
  searchPlaceholder?: string
  rowActions?: (record: T, refresh: () => Promise<void>) => ReactNode
  expandable?: TableProps<T>['expandable']
}

/** Declarative CRUD page: wires service + SchemaDataTable + SchemaDrawerForm with react-query cache invalidation. */
export function ResourceCrudPage<T extends { id: string }, TInput>(props: ResourceCrudPageProps<T, TInput>) {
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [keyword, setKeyword] = useState('')
  const [filterValues, setFilterValues] = useState<Record<string, string | undefined>>({})
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [editing, setEditing] = useState<T | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const query = { keyword, ...filterValues, page, pageSize }
  const list = useQuery({ queryKey: [props.queryKey, query], queryFn: () => props.service.list(query) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: [props.queryKey] })

  const save = useMutation({
    mutationFn: (values: TInput) => (editing ? props.service.update(editing.id, values) : props.service.create(values)),
    onSuccess: async () => {
      message.success(editing ? '保存成功' : '创建成功')
      setDrawerOpen(false)
      await refresh()
    },
  })

  const remove = async (record: T) => {
    await props.service.remove(record.id)
    message.success('删除成功')
    await refresh()
  }

  return (
    <div>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        {props.title}
      </Typography.Title>
      {props.subtitle && <Typography.Paragraph type="secondary">{props.subtitle}</Typography.Paragraph>}
      <SchemaDataTable<T>
        columns={props.columns}
        data={list.data?.items ?? []}
        total={list.data?.total ?? 0}
        page={page}
        pageSize={pageSize}
        loading={list.isLoading}
        onPageChange={(p, s) => {
          setPage(p)
          setPageSize(s)
        }}
        keyword={keyword}
        onKeywordChange={(v) => {
          setKeyword(v)
          setPage(1)
        }}
        searchPlaceholder={props.searchPlaceholder}
        filters={props.filters}
        filterValues={filterValues}
        onFilterChange={(k, v) => {
          setFilterValues((prev) => ({ ...prev, [k]: v }))
          setPage(1)
        }}
        onResetFilters={() => {
          setFilterValues({})
          setPage(1)
        }}
        toolbarExtra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null)
              setDrawerOpen(true)
            }}
          >
            新建{props.resourceName}
          </Button>
        }
        rowActions={props.rowActions ? (record) => props.rowActions?.(record, refresh) : undefined}
        onEdit={(record) => {
          setEditing(record)
          setDrawerOpen(true)
        }}
        onDelete={remove}
        expandable={props.expandable}
      />
      <SchemaDrawerForm<TInput>
        open={drawerOpen}
        title={editing ? `编辑${props.resourceName}` : `新建${props.resourceName}`}
        fields={props.fields}
        schema={props.schema}
        initialValues={editing ?? props.createDefaults}
        onSubmit={async (values) => {
          await save.mutateAsync(values)
        }}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  )
}
