import { Navigate, Outlet } from 'react-router-dom'
import { hasPermission } from '../features/auth/permissions'
import { useAuth } from '../features/auth/hooks/useAuth'
import { routes } from './routeConfig'

export default function RequirePermission({ permission }) {
  const { user } = useAuth()

  if (!hasPermission(user, permission)) {
    return <Navigate to={routes.dashboard} replace />
  }

  return <Outlet />
}
