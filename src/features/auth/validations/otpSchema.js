export function validateOtp(code) {
  if (!code) return 'Enter the 6-character code'
  if (!/^[A-Z0-9]{6}$/.test(code)) return 'Enter all 6 letters or digits'
  return ''
}
