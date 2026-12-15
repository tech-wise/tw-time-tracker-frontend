import { Navigate, useLocation } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import OtpForm from '../components/OtpForm'
import { useAuth } from '../hooks/useAuth'
import { getPendingSignIn } from '../services/authService'

export default function OtpPage() {
  const { ready, isAuthenticated, user } = useAuth()
  const location = useLocation()
  const pending = getPendingSignIn()
  const email = location.state?.email || pending?.email
  const otpId = location.state?.otpId || pending?.otpId

  if (!ready) return null

  if (isAuthenticated) {
    return <Navigate to={user?.mustChangePassword ? routes.account : routes.dashboard} replace />
  }

  if (!email || !otpId) {
    return <Navigate to={routes.login} replace />
  }

  return (
    <AuthLayout>
      <OtpForm email={email} otpId={otpId} destination={location.state?.from?.pathname} />
    </AuthLayout>
  )
}
