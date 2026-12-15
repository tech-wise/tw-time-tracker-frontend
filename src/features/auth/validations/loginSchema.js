const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin(values) {
  const errors = {}
  const email = values.email.trim()

  if (!email) errors.email = 'Email is required'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid work email'

  if (!values.password) errors.password = 'Password is required'
  else if (values.password.length < 6) errors.password = 'Use at least 6 characters'

  return errors
}
