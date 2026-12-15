import { Navigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import ForgotPasswordForm from '../components/ForgotPasswordForm'
import { useAuth } from '../hooks/useAuth'

export default function ForgotPasswordPage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={routes.dashboard} replace />
  }

  return (
    <AuthLayout>
      <ForgotPasswordForm />
    </AuthLayout>
  )
}
