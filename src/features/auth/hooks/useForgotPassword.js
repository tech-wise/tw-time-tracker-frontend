import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { ApiError } from '../../../services/api/api-client'
import { clearResetEmail, fieldErrors, requestPasswordReset } from '../services/authService'
import { validateForgotPassword } from '../validations/forgotPasswordSchema'

export function useForgotPassword() {
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '' })
  const [errors, setErrors] = useState({})
  const resetMutation = useMutation({ mutationFn: requestPasswordReset })

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateForgotPassword(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const result = await resetMutation.mutateAsync(values)
      navigate(routes.resetPassword, {
        replace: true,
        state: { email: result.email, notice: result.message },
      })
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setErrors({
        ...fields,
        form: fields.email ? undefined : error.message || 'Could not send a reset code',
      })
    }
  }

  function handleBack() {
    clearResetEmail()
    navigate(routes.login)
  }

  return { values, errors, submitting: resetMutation.isPending, handleChange, handleSubmit, handleBack }
}
