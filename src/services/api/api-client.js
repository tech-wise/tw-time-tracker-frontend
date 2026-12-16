import { appConfig } from '../../config/app'

export class ApiError extends Error {
  constructor(message, { status, code, details, retryAfterSeconds } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details ?? []
    this.retryAfterSeconds = retryAfterSeconds
  }
}

let refreshPromise = null

function messageFor(error) {
  if (typeof error?.retryAfterSeconds === 'number') {
    const minutes = Math.max(1, Math.ceil(error.retryAfterSeconds / 60))
    return `${error.message} Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`
  }
  return error?.message || 'Request failed'
}

async function readBody(response) {
  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function toError(response, payload) {
  const error = payload?.error
  return new ApiError(messageFor(error), {
    status: response.status,
    code: error?.code,
    details: error?.details,
    retryAfterSeconds: error?.retryAfterSeconds,
  })
}

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${appConfig.apiBaseUrl}/api/v1/session/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }).finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export async function apiClient(path, { method = 'GET', body, formData, headers, skipRefresh = false } = {}) {
  const response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body && !formData ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: formData ?? (body ? JSON.stringify(body) : undefined),
  })

  if (response.status === 401 && !skipRefresh) {
    const refreshed = await refreshSession()
    if (refreshed.ok) {
      return apiClient(path, { method, body, formData, headers, skipRefresh: true })
    }
  }

  const payload = await readBody(response)
  if (!response.ok) throw toError(response, payload)

  return {
    status: response.status,
    message: typeof payload?.message === 'string' ? payload.message : '',
    data: payload?.data ?? null,
  }
}
