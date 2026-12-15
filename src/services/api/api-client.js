import { appConfig } from '../../config/app'

export async function apiClient(path, { method = 'GET', body, headers } = {}) {
  const response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const error = new Error('Request failed')
    error.status = response.status
    throw error
  }

  if (response.status === 204) return null
  return response.json()
}
