import { Navigate, useLocation } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import ResetPasswordForm from '../components/ResetPasswordForm'
import { useAuth } from '../hooks/useAuth'
import { getResetEmail } from '../services/authService'

export default function ResetPasswordPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const email = location.state?.email || getResetEmail()

  if (isAuthenticated) {
    return <Navigate to={routes.dashboard} replace />
  }

  if (!email) {
    return <Navigate to={routes.forgotPassword} replace />
  }

  return (
    <AuthLayout>
      <ResetPasswordForm email={email} />
    </AuthLayout>
  )
}
