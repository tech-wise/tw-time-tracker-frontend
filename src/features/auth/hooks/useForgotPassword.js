import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { beginPasswordReset, clearResetEmail } from '../services/authService'
import { validateForgotPassword } from '../validations/forgotPasswordSchema'

export function useForgotPassword() {
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '' })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateForgotPassword(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const email = beginPasswordReset(values)
    navigate(routes.resetPassword, { replace: true, state: { email } })
  }

  function handleBack() {
    clearResetEmail()
    navigate(routes.login)
  }

  return { values, errors, handleChange, handleSubmit, handleBack }
}
