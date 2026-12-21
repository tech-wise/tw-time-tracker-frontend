import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Loader from '../components/common/Loader'
import { useAuth } from '../features/auth/hooks/useAuth'
import { routes } from './routeConfig'

export default function ProtectedRoute() {
  const { ready, isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Loader label="Loading" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={routes.login} replace state={{ from: location }} />
  }

  if (user?.mustChangePassword && location.pathname !== routes.account) {
    return <Navigate to={routes.account} replace />
  }

  return <Outlet />
}
