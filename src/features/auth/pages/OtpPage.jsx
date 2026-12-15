import { Navigate, useLocation } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import OtpForm from '../components/OtpForm'
import { useAuth } from '../hooks/useAuth'
import { getPendingEmail } from '../services/authService'

export default function OtpPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const email = location.state?.email || getPendingEmail()

  if (isAuthenticated) {
    return <Navigate to={routes.dashboard} replace />
  }

  if (!email) {
    return <Navigate to={routes.login} replace />
  }

  return (
    <AuthLayout>
      <OtpForm email={email} destination={location.state?.from?.pathname} />
    </AuthLayout>
  )
}
