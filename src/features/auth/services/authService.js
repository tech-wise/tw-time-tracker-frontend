import { ApiError, apiClient, refreshSession } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'
import { queryKeys } from '../../../services/api/queryKeys'
import {
  getLocalStorageItem,
  getSessionStorageItem,
  removeLocalStorageItem,
  removeSessionStorageItem,
  setLocalStorageItem,
  setSessionStorageItem,
} from '../../../services/storage'

const PENDING_KEY = 'tw.auth.pending'
const RESET_KEY = 'tw.auth.reset'
/** Match the API login-code TTL (AUTH_RULES.otpTtlMs). */
const PENDING_TTL_MS = 10 * 60 * 1000
let pendingPassword = ''

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

export function toAppUser(session) {
  const person = session?.user
  if (!person) return null
  return {
    id: person.id,
    firstName: person.firstName ?? '',
    lastName: person.lastName ?? '',
    name: `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim(),
    email: person.email,
    role: person.role?.name ?? 'Employee',
    roleSlug: person.role?.slug ?? '',
    permissions: person.permissions ?? [],
    mustChangePassword: Boolean(session.mustChangePassword),
  }
}

function isPendingAlive(pending) {
  if (!pending?.email || !pending?.otpId) return false
  const expiresAt = Date.parse(pending.expiresAt)
  if (!Number.isFinite(expiresAt)) return false
  return expiresAt > Date.now()
}

function parsePending(raw) {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!isPendingAlive(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

// localStorage so /verify works after refresh or when the email link opens another tab.
// Cleared automatically after 10 minutes (or when the API expiry is sooner).
function readPending() {
  const fromLocal = parsePending(getLocalStorageItem(PENDING_KEY))
  if (fromLocal) return fromLocal

  const fromSession = parsePending(getSessionStorageItem(PENDING_KEY))
  if (fromSession) {
    writePending(fromSession)
    return fromSession
  }

  removeLocalStorageItem(PENDING_KEY)
  removeSessionStorageItem(PENDING_KEY)
  return null
}

function writePending(pending) {
  setLocalStorageItem(PENDING_KEY, JSON.stringify(pending))
  removeSessionStorageItem(PENDING_KEY)
}

export function getPendingSignIn() {
  return readPending()
}

export function getPendingEmail() {
  return readPending()?.email ?? ''
}

export function clearPendingEmail() {
  removeLocalStorageItem(PENDING_KEY)
  removeSessionStorageItem(PENDING_KEY)
  pendingPassword = ''
}

export function getResetEmail() {
  return getSessionStorageItem(RESET_KEY) ?? ''
}

export function clearResetEmail() {
  removeSessionStorageItem(RESET_KEY)
}

export async function signIn({ email, password }) {
  const nextEmail = email.trim().toLowerCase()
  const { status, data } = await apiClient(endpoints.login, {
    method: 'POST',
    body: { email: nextEmail, password },
    skipRefresh: true,
  })

  if (status === 201) {
    clearPendingEmail()
    return { kind: 'session', user: toAppUser(data) }
  }

  const otpId = data?.oneTimePassword?.id
  if (!otpId) throw new Error('Sign in did not return a verification code')

  const apiExpiry = Date.parse(data?.oneTimePassword?.expiresAt)
  const expiresAt = Number.isFinite(apiExpiry)
    ? new Date(apiExpiry).toISOString()
    : new Date(Date.now() + PENDING_TTL_MS).toISOString()

  writePending({ email: nextEmail, otpId, expiresAt })
  pendingPassword = password
  return { kind: 'otp', email: nextEmail, otpId }
}

export async function resendLoginCode() {
  const pending = readPending()
  if (!pending?.email || !pendingPassword) {
    throw new Error('Sign in again to send a new code')
  }
  return signIn({ email: pending.email, password: pendingPassword })
}

export async function verifyLoginCode({ otpId, code, trustDevice }) {
  const { data } = await apiClient(endpoints.loginOtp(otpId), {
    method: 'POST',
    body: { code, trustDevice },
    skipRefresh: true,
  })
  clearPendingEmail()
  return toAppUser(data)
}

export async function fetchSession() {
  try {
    const { data } = await apiClient(endpoints.session)
    return toAppUser(data)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export async function loadSession({ client }) {
  const cached = client.getQueryData(queryKeys.session)
  if (cached) {
    const refreshed = await refreshSession()
    if (!refreshed.ok) return null
  }
  return fetchSession()
}

export async function endSession() {
  await apiClient(endpoints.logout, { method: 'POST', skipRefresh: true })
}

export async function requestPasswordReset({ email }) {
  const nextEmail = email.trim().toLowerCase()
  const result = await apiClient(endpoints.passwordResets, {
    method: 'POST',
    body: { email: nextEmail },
    skipRefresh: true,
  })
  setSessionStorageItem(RESET_KEY, nextEmail)
  return {
    email: nextEmail,
    message: result.message || 'If an account exists for that email, a reset code has been sent.',
  }
}

export async function confirmPasswordReset({ email, code, password, confirmPassword }) {
  await apiClient(endpoints.passwordResetVerification, {
    method: 'POST',
    body: { email, code, password, confirmPassword },
    skipRefresh: true,
  })
  clearResetEmail()
}

export async function replacePassword({ currentPassword, password }) {
  return apiClient(endpoints.currentPassword, {
    method: 'PUT',
    body: { currentPassword, password },
  })
}

export async function getProfile() {
  const { data } = await apiClient(endpoints.profile)
  return data
}

export function uploadOwnAvatar(file) {
  const data = new FormData()
  data.append('avatar', file)
  return apiClient(endpoints.ownAvatar, { method: 'PUT', formData: data })
}

export function deleteOwnAvatar() {
  return apiClient(endpoints.ownAvatar, { method: 'DELETE' })
}

export async function listTrustedDevices() {
  const { data } = await apiClient(endpoints.trustedDevices)
  return Array.isArray(data) ? data : []
}

export async function revokeTrustedDevice(id) {
  await apiClient(endpoints.trustedDevice(id), { method: 'DELETE' })
}
