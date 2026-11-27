import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { btn, renderApp } from './helpers'

const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const rowOf = (text: string) => screen.getByText(text).closest('tr') as HTMLElement

describe('Dashboard', () => {
  it('shows summary statistics from the mock API', async () => {
    renderApp('/')
    expect(await screen.findByText('Citywalk 点位总数')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('进行中夏令营').closest('.ant-statistic')).toHaveTextContent('4'))
  })
})

describe('Citywalk CRUD', () => {
  it('lists seeded spots and searches by keyword', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/citywalk')
    expect(await screen.findByText('中轴线城市漫步驿站')).toBeInTheDocument()
    expect(screen.getByText('阿治曼海滨自习室')).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText(/搜索名称/), '迪拜{enter}')
    await waitFor(() => expect(screen.queryByText('中轴线城市漫步驿站')).not.toBeInTheDocument())
    expect(screen.getByText('Dubai Marina 星店')).toBeInTheDocument()
  })

  it('approves a pending spot', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/citywalk')
    await screen.findByText('阿治曼海滨自习室')
    expect(screen.getAllByRole('button', { name: btn('审批通过') })).toHaveLength(2)
    await user.click(within(rowOf('阿治曼海滨自习室')).getByRole('button', { name: btn('审批通过') }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: btn('审批通过') })).toHaveLength(1))
  })

  it('creates a spot through the drawer form', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/citywalk')
    await screen.findByText('中轴线城市漫步驿站')
    await user.click(screen.getByRole('button', { name: /新建点位/ }))
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('请输入点位名称')).toBeInTheDocument()

    fill('城市编码', '440300')
    fill('城市名称', '深圳')
    fill('点位名称', '测试新点位')
    fill('城市地标', '深圳湾')
    fill('详细地址', '深圳市南山区海滨路 1 号')
    fill('营业时间', '09:00-18:00')
    fill('手机 / 微信', '138****0100')
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('测试新点位')).toBeInTheDocument()
  })

  it('edits and deletes a spot', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/citywalk')
    await screen.findByText('中轴线城市漫步驿站')
    await user.click(within(rowOf('中轴线城市漫步驿站')).getByRole('button', { name: btn('编辑') }))
    const nameInput = await screen.findByLabelText('点位名称')
    fireEvent.change(nameInput, { target: { value: '中轴线漫步驿站二期' } })
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('中轴线漫步驿站二期')).toBeInTheDocument()

    await user.click(within(rowOf('中轴线漫步驿站二期')).getByRole('button', { name: btn('删除') }))
    await user.click(await screen.findByRole('button', { name: btn('确认删除') }))
    await waitFor(() => expect(screen.queryByText('中轴线漫步驿站二期')).not.toBeInTheDocument())
  })
})

describe('Summer camp CRUD', () => {
  const SEEDED_CAMP = '青少年机器人编程暑期创客集训营'

  it('lists the seeded campaign and expands group progress', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/summer-camps')
    expect(await screen.findByText(SEEDED_CAMP)).toBeInTheDocument()
    await user.click(within(rowOf(SEEDED_CAMP)).getByRole('button', { name: /展开行|Expand row/ }))
    expect(await screen.findByText('团长：王小明')).toBeInTheDocument()
  })

  it('toggles campaign state', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/summer-camps')
    await screen.findByText(SEEDED_CAMP)
    await user.click(within(rowOf(SEEDED_CAMP)).getByRole('button', { name: btn('结束活动') }))
    expect(await within(rowOf(SEEDED_CAMP)).findByRole('button', { name: btn('重新开启') })).toBeInTheDocument()
  })

  it('creates a campaign with tiered pricing, then deletes it', async () => {
    const user = userEvent.setup({ delay: null, pointerEventsCheck: 0 })
    renderApp('/summer-camps')
    await screen.findByText(SEEDED_CAMP)
    await user.click(screen.getByRole('button', { name: /新建活动/ }))
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('请输入活动主题')).toBeInTheDocument()

    fill('活动主题', '深圳科学探索夏令营')
    fill('活动主办方', '远行研学社')
    fill('主办方电话', '400-800-0111')
    fill('主办方地址', '深圳市南山区科技园')
    fill('活动时间', '2026-08-01 ～ 2026-08-07')
    await user.type(screen.getByLabelText('校区 / 营地'), '南山营地{enter}')
    await user.type(screen.getByLabelText('班型'), '科学实验班{enter}')
    await user.click(screen.getByRole('button', { name: btn('提交') }))
    expect(await screen.findByText('深圳科学探索夏令营')).toBeInTheDocument()

    await user.click(within(rowOf('深圳科学探索夏令营')).getByRole('button', { name: btn('删除') }))
    await user.click(await screen.findByRole('button', { name: btn('确认删除') }))
    await waitFor(() => expect(screen.queryByText('深圳科学探索夏令营')).not.toBeInTheDocument())
  })
})
