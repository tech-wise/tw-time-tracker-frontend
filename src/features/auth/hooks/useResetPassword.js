import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { clearResetEmail } from '../services/authService'
import { validateResetPassword } from '../validations/resetPasswordSchema'

export function useResetPassword() {
  const navigate = useNavigate()
  const [values, setValues] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateResetPassword(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    clearResetEmail()
    navigate(routes.login, {
      replace: true,
      state: { notice: 'Password updated. Sign in with your new password.' },
    })
  }

  function handleBack() {
    clearResetEmail()
    navigate(routes.login)
  }

  return { values, errors, handleChange, handleSubmit, handleBack }
}
