import { Navigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import LoginForm from '../components/LoginForm'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={routes.dashboard} replace />
  }

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
