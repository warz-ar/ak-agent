import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { z } from 'zod'
import { SchemaDataTable } from '@/components/shared/SchemaDataTable'
import { SchemaDrawerForm } from '@/components/shared/SchemaDrawerForm'
import { btn } from './helpers'

interface Row {
  id: string
  name: string
}
const rows: Row[] = [
  { id: '1', name: '北京点位' },
  { id: '2', name: '迪拜点位' },
]

describe('SchemaDataTable', () => {
  it('fires search, edit and confirmed delete callbacks', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    const onKeywordChange = vi.fn()
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    render(
      <SchemaDataTable<Row>
        columns={[{ title: '名称', dataIndex: 'name' }]}
        data={rows}
        total={2}
        page={1}
        pageSize={10}
        onPageChange={() => {}}
        keyword=""
        onKeywordChange={onKeywordChange}
        searchPlaceholder="搜索"
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    )
    await user.type(screen.getByPlaceholderText('搜索'), '迪拜{enter}')
    await waitFor(() => expect(onKeywordChange).toHaveBeenCalledWith('迪拜'))

    const row = screen.getByText('北京点位').closest('tr') as HTMLElement
    await user.click(within(row).getByRole('button', { name: btn('编辑') }))
    expect(onEdit).toHaveBeenCalledWith(rows[0])

    await user.click(within(row).getByRole('button', { name: btn('删除') }))
    expect(onDelete).not.toHaveBeenCalled()
    await user.click(await screen.findByRole('button', { name: btn('确认删除') }))
    expect(onDelete).toHaveBeenCalledWith(rows[0])
  })
})

describe('SchemaDrawerForm', () => {
  const schema = z.object({ name: z.string().min(2, '请输入名称') })

  it('shows Zod errors and blocks invalid submit, then submits valid values', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <SchemaDrawerForm
        open
        title="新建"
        fields={[{ name: 'name', label: '名称', type: 'text', required: true }]}
        schema={schema}
        onSubmit={onSubmit}
        onClose={() => {}}
      />,
    )
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('请输入名称')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('名称'), { target: { value: '星澜空间' } })
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: '星澜空间' }))
  })
})
