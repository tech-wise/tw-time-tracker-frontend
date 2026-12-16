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

export async function listDepartments() {
  const { data } = await apiClient(endpoints.departments)
  return Array.isArray(data) ? data : []
}

export async function createDepartment(department) {
  return apiClient(endpoints.departments, {
    method: 'POST',
    body: department,
  })
}

export async function updateDepartment({ id, code, name }) {
  return apiClient(endpoints.department(id), {
    method: 'PATCH',
    body: { code, name },
  })
}

export async function deleteDepartment(id) {
  const result = await apiClient(endpoints.department(id), { method: 'DELETE' })
  return { ...result, message: result.message || 'Deletion successful.' }
}
