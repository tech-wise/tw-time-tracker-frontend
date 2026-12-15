import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { ApiError } from '../../../services/api/api-client'
import { clearResetEmail, confirmPasswordReset, fieldErrors } from '../services/authService'
import { validateResetPassword } from '../validations/resetPasswordSchema'

export function useResetPassword(email) {
  const navigate = useNavigate()
  const [values, setValues] = useState({ code: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const resetMutation = useMutation({ mutationFn: confirmPasswordReset })

  function handleChange(event) {
    const { name, value } = event.target
    const nextValue = name === 'code' ? value.toUpperCase() : value
    setValues((current) => ({ ...current, [name]: nextValue }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateResetPassword(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      await resetMutation.mutateAsync({ email, ...values })
      navigate(routes.login, {
        replace: true,
        state: { notice: 'Password updated. Sign in with your new password.' },
      })
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setErrors({
        ...fields,
        form: Object.keys(fields).length > 0 ? undefined : error.message || 'Could not reset the password',
      })
    }
  }

  function handleBack() {
    clearResetEmail()
    navigate(routes.login)
  }

  return { values, errors, submitting: resetMutation.isPending, handleChange, handleSubmit, handleBack }
}
