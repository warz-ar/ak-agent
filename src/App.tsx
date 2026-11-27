import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { Route, Routes } from 'react-router-dom'
import { CitywalkPage } from '@/features/CitywalkPage'
import { DashboardPage } from '@/features/DashboardPage'
import { SaasLayout } from '@/features/SaasLayout'
import { SummerCampPage } from '@/features/SummerCampPage'

/** Routes + antd providers. Router and QueryClientProvider are supplied by main.tsx (or by tests). */
export default function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <Routes>
          <Route element={<SaasLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="citywalk" element={<CitywalkPage />} />
            <Route path="summer-camps" element={<SummerCampPage />} />
          </Route>
        </Routes>
      </AntdApp>
    </ConfigProvider>
  )
}
