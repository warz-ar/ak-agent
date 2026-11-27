import { CompassOutlined, DashboardOutlined, ReloadOutlined, RocketOutlined } from '@ant-design/icons'
import { useQueryClient } from '@tanstack/react-query'
import { App, Button, Layout, Menu, Tag, Typography } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { mockControlService } from '@/services/dashboard-service'
import { apiMode } from '@/services/http-client'

const { Sider, Header, Content } = Layout

const items = [
  { key: '/', icon: <DashboardOutlined />, label: '工作台概览' },
  { key: '/citywalk', icon: <CompassOutlined />, label: 'Citywalk 点位管理' },
  { key: '/summer-camps', icon: <RocketOutlined />, label: '夏令营活动管理' },
]

export function SaasLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const { message } = App.useApp()

  const reset = async () => {
    await mockControlService.reset()
    await queryClient.invalidateQueries()
    message.success('演示数据已重置')
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" breakpoint="lg" collapsedWidth={64}>
        <Typography.Title level={5} style={{ margin: 16 }}>
          AK Agent
        </Typography.Title>
        <Menu mode="inline" selectedKeys={[pathname]} items={items} onClick={(e) => navigate(e.key)} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12 }}>
          <Tag color={apiMode === 'mock' ? 'orange' : 'green'}>{apiMode === 'mock' ? 'MOCK API' : 'REMOTE API'}</Tag>
          {apiMode === 'mock' && (
            <Button icon={<ReloadOutlined />} onClick={reset}>
              重置演示数据
            </Button>
          )}
        </Header>
        <Content style={{ margin: 16 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
