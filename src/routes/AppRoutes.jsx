import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import AccountPage from '../features/auth/pages/AccountPage'
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage'
import LoginPage from '../features/auth/pages/LoginPage'
import OtpPage from '../features/auth/pages/OtpPage'
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import DepartmentsPage from '../features/departments/pages/DepartmentsPage'
import RolesPage from '../features/roles/pages/RolesPage'
import EmployeesPage from '../features/employees/pages/EmployeesPage'
import NotificationsPage from '../features/notifications/pages/NotificationsPage'
import UnmarkedAttendancePage from '../features/attendance/pages/UnmarkedAttendancePage'
import AttendanceLogPage from '../features/attendance/pages/AttendanceLogPage'
import HolidaysPage from '../features/holidays/pages/HolidaysPage'
import AttendanceRulesPage from '../features/attendance/pages/AttendanceRulesPage'
import PayrollPage from '../features/salary/pages/PayrollPage'
import { managementNav } from '../constants/navigation'
import { useAuth } from '../features/auth/hooks/useAuth'
import { hasPermission, isAdminRole } from '../features/auth/permissions'
import ProtectedRoute from './ProtectedRoute'
import RequirePermission from './RequirePermission'
import { routes } from './routeConfig'

function viewPermission(id) {
  return managementNav.find((item) => item.id === id)?.permission
}

function RequireAdminAttendanceRules() {
  const { user } = useAuth()
  if (!isAdminRole(user) || !hasPermission(user, 'attendance.read')) {
    return <Navigate to={routes.dashboard} replace />
  }
  return <Outlet />
}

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
          <Route element={<RequireAdminAttendanceRules />}>
            <Route path={routes.attendanceRules} element={<AttendanceRulesPage />} />
          </Route>
          <Route path={routes.dashboard} element={<DashboardPage />} />
          <Route element={<RequirePermission permission={viewPermission('department')} />}>
            <Route path={routes.departments} element={<DepartmentsPage />} />
          </Route>
          <Route element={<RequirePermission permission={viewPermission('roles')} />}>
            <Route path={routes.roles} element={<RolesPage />} />
          </Route>
          <Route element={<RequirePermission permission={viewPermission('employee')} />}>
            <Route path={routes.employees} element={<EmployeesPage />} />
          </Route>
          <Route path={routes.attendance} element={<Navigate to={routes.attendanceLog} replace />} />
          <Route element={<RequirePermission permission={viewPermission('unmarked-attendance')} />}>
            <Route path={routes.unmarkedAttendance} element={<UnmarkedAttendancePage />} />
          </Route>
          <Route element={<RequirePermission permission={viewPermission('attendance-log')} />}>
            <Route path={routes.attendanceLog} element={<AttendanceLogPage />} />
          </Route>
          <Route element={<RequirePermission permission={viewPermission('holidays')} />}>
            <Route path={routes.holidays} element={<HolidaysPage />} />
          </Route>
          <Route element={<RequirePermission permission={viewPermission('payroll')} />}>
            <Route path={routes.payroll} element={<PayrollPage />} />
          </Route>
          <Route path={routes.notifications} element={<NotificationsPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to={routes.dashboard} replace />} />
      <Route path="*" element={<Navigate to={routes.dashboard} replace />} />
    </Routes>
  )
}
