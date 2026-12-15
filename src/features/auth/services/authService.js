import { ApiError, apiClient, refreshSession } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'
import { queryKeys } from '../../../services/api/queryKeys'

const PENDING_KEY = 'tw.auth.pending'
const RESET_KEY = 'tw.auth.reset'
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
    name: `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim(),
    email: person.email,
    role: person.role?.name ?? 'Employee',
    roleSlug: person.role?.slug ?? '',
    permissions: person.permissions ?? [],
    mustChangePassword: Boolean(session.mustChangePassword),
  }
}

function readPending() {
  const raw = sessionStorage.getItem(PENDING_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.email && parsed?.otpId) return parsed
  } catch {
    return null
  }
  return null
}

export function getPendingSignIn() {
  return readPending()
}

export function getPendingEmail() {
  return readPending()?.email ?? ''
}

export function clearPendingEmail() {
  sessionStorage.removeItem(PENDING_KEY)
  pendingPassword = ''
}

export function getResetEmail() {
  return sessionStorage.getItem(RESET_KEY) ?? ''
}

export function clearResetEmail() {
  sessionStorage.removeItem(RESET_KEY)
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

  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ email: nextEmail, otpId }))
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
  const { data } = await apiClient(endpoints.passwordResets, {
    method: 'POST',
    body: { email: nextEmail },
    skipRefresh: true,
  })
  sessionStorage.setItem(RESET_KEY, nextEmail)
  return { email: nextEmail, message: data?.message ?? '' }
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
  await apiClient(endpoints.currentPassword, {
    method: 'PUT',
    body: { currentPassword, password },
  })
}

export async function listTrustedDevices() {
  const { data } = await apiClient(endpoints.trustedDevices)
  return Array.isArray(data) ? data : []
}

export async function revokeTrustedDevice(id) {
  await apiClient(endpoints.trustedDevice(id), { method: 'DELETE' })
}
