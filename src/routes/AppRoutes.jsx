import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import AccountPage from '../features/auth/pages/AccountPage'
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage'
import LoginPage from '../features/auth/pages/LoginPage'
import OtpPage from '../features/auth/pages/OtpPage'
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import DepartmentsPage from '../features/departments/pages/DepartmentsPage'
import EmployeesPage from '../features/employees/pages/EmployeesPage'
import NotificationsPage from '../features/notifications/pages/NotificationsPage'
import ProtectedRoute from './ProtectedRoute'
import { routes } from './routeConfig'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={routes.login} element={<LoginPage />} />
      <Route path={routes.verify} element={<OtpPage />} />
      <Route path={routes.forgotPassword} element={<ForgotPasswordPage />} />
      <Route path={routes.resetPassword} element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={routes.account} element={<AccountPage />} />
          <Route path={routes.dashboard} element={<DashboardPage />} />
          <Route path={routes.departments} element={<DepartmentsPage />} />
          <Route path={routes.employees} element={<EmployeesPage />} />
          <Route path={routes.notifications} element={<NotificationsPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to={routes.dashboard} replace />} />
      <Route path="*" element={<Navigate to={routes.dashboard} replace />} />
    </Routes>
  )
}
