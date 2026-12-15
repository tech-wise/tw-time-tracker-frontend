export function validateResetPassword(values) {
  const errors = {}

  if (!values.password) errors.password = 'New password is required'
  else if (values.password.length < 6) errors.password = 'Use at least 6 characters'

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your new password'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match'

  return errors
}
