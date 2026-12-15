import { Navigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import LoginForm from '../components/LoginForm'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { ready, isAuthenticated, user } = useAuth()

  if (!ready) return null

  if (isAuthenticated) {
    return <Navigate to={user?.mustChangePassword ? routes.account : routes.dashboard} replace />
  }

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
