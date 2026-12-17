import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

export { hasPermission } from '../../auth/permissions'

function withQuery(path, params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `${path}?${query}` : path
}

export async function listHolidays({ from, to } = {}) {
  const { data } = await apiClient(withQuery(endpoints.holidays, { from, to }))
  return Array.isArray(data) ? data : []
}

export async function upsertHoliday({ date, name }) {
  return apiClient(endpoints.holidays, {
    method: 'PUT',
    body: { date, name },
  })
}

export async function deleteHoliday(date) {
  const result = await apiClient(endpoints.holiday(date), { method: 'DELETE' })
  return { ...result, message: result.message || 'Deletion successful.' }
}
