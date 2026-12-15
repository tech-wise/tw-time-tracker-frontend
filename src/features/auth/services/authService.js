const PENDING_KEY = 'tw.auth.pending'
const RESET_KEY = 'tw.auth.reset'

export function signIn({ email }) {
  return {
    name: 'Patrick Star',
    email: email.trim(),
    role: 'Admin',
  }
}

export function beginSignIn({ email }) {
  const nextEmail = email.trim()
  sessionStorage.setItem(PENDING_KEY, nextEmail)
  return nextEmail
}

export function getPendingEmail() {
  return sessionStorage.getItem(PENDING_KEY)
}

export function clearPendingEmail() {
  sessionStorage.removeItem(PENDING_KEY)
}

export function beginPasswordReset({ email }) {
  const nextEmail = email.trim()
  sessionStorage.setItem(RESET_KEY, nextEmail)
  return nextEmail
}

export function getResetEmail() {
  return sessionStorage.getItem(RESET_KEY)
}

export function clearResetEmail() {
  sessionStorage.removeItem(RESET_KEY)
}
