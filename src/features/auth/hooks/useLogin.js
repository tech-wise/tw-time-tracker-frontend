import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { beginSignIn } from '../services/authService'
import { validateLogin } from '../validations/loginSchema'

export function useLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const email = beginSignIn(values)
    navigate(routes.verify, {
      replace: true,
      state: { email, from: location.state?.from },
    })
  }

  return { values, errors, handleChange, handleSubmit }
}
