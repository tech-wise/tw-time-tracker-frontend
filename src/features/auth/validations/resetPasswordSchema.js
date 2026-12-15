const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/

export function validateNewPassword(values) {
  const errors = {}

  if (!values.password) errors.password = 'New password is required'
  else if (!STRONG_PASSWORD.test(values.password)) {
    errors.password = 'Use 12–128 characters with upper, lower, digit, and symbol'
  }

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your new password'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match'

  return errors
}

export function validateResetPassword(values) {
  const errors = validateNewPassword(values)
  const code = values.code.trim().toUpperCase()

  if (!code) errors.code = 'Reset code is required'
  else if (!/^[A-Z0-9]{6}$/.test(code)) errors.code = 'Enter the 6-character code from the email'

  return errors
}
