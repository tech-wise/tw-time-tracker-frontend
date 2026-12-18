const SESSION_KEY = 'tw.auth.user'

export function getLocalStorageItem(key) {
  return localStorage.getItem(key)
}

export function setLocalStorageItem(key, value) {
  localStorage.setItem(key, value)
}

export function removeLocalStorageItem(key) {
  localStorage.removeItem(key)
}

export function getSessionStorageItem(key) {
  return sessionStorage.getItem(key)
}

export function setSessionStorageItem(key, value) {
  sessionStorage.setItem(key, value)
}

export function removeSessionStorageItem(key) {
  sessionStorage.removeItem(key)
}

export function getSession() {
  const raw = getSessionStorageItem(SESSION_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    removeSessionStorageItem(SESSION_KEY)
    return null
  }
}

export function setSession(user) {
  setSessionStorageItem(SESSION_KEY, JSON.stringify(user))
}

export function clearSession() {
  removeSessionStorageItem(SESSION_KEY)
}
