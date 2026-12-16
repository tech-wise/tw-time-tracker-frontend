import { Navigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import AuthLayout from '../components/AuthLayout'
import LoginForm from '../components/LoginForm'
import { useAuth } from '../hooks/useAuth'
import { getPendingSignIn } from '../services/authService'

export default function LoginPage() {
  const { ready, isAuthenticated, user } = useAuth()
  const pending = getPendingSignIn()

  if (!ready) return null

  if (isAuthenticated) {
    return <Navigate to={user?.mustChangePassword ? routes.account : routes.dashboard} replace />
  }

  // Resume the OTP step when a code was already requested (e.g. /verify had no router state).
  if (pending?.email && pending?.otpId) {
    return <Navigate to={routes.verify} replace state={{ email: pending.email, otpId: pending.otpId }} />
  }

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
