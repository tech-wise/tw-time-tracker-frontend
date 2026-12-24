import { appConfig } from '../../config/app'
import { refreshSession } from './api-client'

export async function fetchBlobUrl(path) {
  if (!path) return null
  let response = await fetch(`${appConfig.apiBaseUrl}${path}`, { credentials: 'include', cache: 'no-store' })
  if (response.status === 401) {
    const refreshed = await refreshSession()
    if (refreshed.ok) {
      response = await fetch(`${appConfig.apiBaseUrl}${path}`, { credentials: 'include', cache: 'no-store' })
    }
  }
  if (!response.ok) return null
  return URL.createObjectURL(await response.blob())
}
