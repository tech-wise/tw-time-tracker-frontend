import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { ApiError } from '../../../services/api/api-client'
import { fieldErrors, signIn } from '../services/authService'
import { validateLogin } from '../validations/loginSchema'
import { useAuth } from './useAuth'

export function useLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const signInMutation = useMutation({
    mutationFn: signIn,
    onSuccess: (result) => {
      if (result.kind === 'session') login(result.user)
    },
  })

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const result = await signInMutation.mutateAsync(values)
      if (result.kind === 'session') {
        const nextPath = result.user.mustChangePassword
          ? routes.account
          : location.state?.from?.pathname || routes.dashboard
        navigate(nextPath, { replace: true })
        return
      }

      navigate(routes.verify, {
        replace: true,
        state: { email: result.email, otpId: result.otpId, from: location.state?.from },
      })
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setErrors({
        ...fields,
        form: fields.email || fields.password ? undefined : error.message || 'Sign in failed',
      })
    }
  }

  return { values, errors, submitting: signInMutation.isPending, handleChange, handleSubmit }
}
