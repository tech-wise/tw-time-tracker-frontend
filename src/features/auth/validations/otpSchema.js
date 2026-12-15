export function validateOtp(code) {
  if (!code) return 'Enter the 6-digit code'
  if (!/^\d{6}$/.test(code)) return 'Enter all 6 digits'
  return ''
}
