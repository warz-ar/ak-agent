import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Col, Row, Space, Statistic, Typography } from 'antd'
import { Link } from 'react-router-dom'
import { dashboardService } from '@/services/dashboard-service'
import { apiMode } from '@/services/http-client'

export function DashboardPage() {
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardService.summary })
  return (
    <div>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        工作台概览
      </Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Citywalk 点位总数" value={data?.citywalkTotal ?? 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="待审批入驻" value={data?.citywalkPending ?? 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="进行中夏令营" value={data?.campActive ?? 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="累计参团学员" value={data?.campParticipants ?? 0} />
          </Card>
        </Col>
      </Row>
      <Card title="前后端协作" style={{ marginTop: 16 }}>
        <Alert
          type="info"
          showIcon
          message={apiMode === 'mock' ? '当前使用 Mock API（mock/seeds/*.json）' : '当前连接真实后端 API'}
          description="接口契约见 docs/api-contract.md；设置 VITE_API_MODE=remote 与 VITE_API_BASE_URL 即可切换到真实后端，前端代码零改动。"
        />
        <Space style={{ marginTop: 16 }}>
          <Button type="primary">
            <Link to="/citywalk">Citywalk 点位管理</Link>
          </Button>
          <Button>
            <Link to="/summer-camps">夏令营活动管理</Link>
          </Button>
        </Space>
      </Card>
    </div>
  )
}
