import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

export async function listRoles() {
  const { data } = await apiClient(endpoints.roles)
  return Array.isArray(data) ? data : []
}

export async function getRole(id) {
  const { data } = await apiClient(endpoints.role(id))
  return data
}

export async function listPermissions() {
  const { data } = await apiClient(endpoints.permissions)
  return Array.isArray(data) ? data : []
}

export function updateRole({ id, name, description }) {
  return apiClient(endpoints.role(id), {
    method: 'PATCH',
    body: { name, description },
  })
}

export function replaceRolePermissions({ id, permissions }) {
  return apiClient(endpoints.rolePermissions(id), {
    method: 'PUT',
    body: { permissions },
  })
}

export function createRole({ slug, name, description }) {
  return apiClient(endpoints.roles, {
    method: 'POST',
    body: { slug, name, description },
  })
}

export function deleteRole(id) {
  return apiClient(endpoints.role(id), { method: 'DELETE' })
}
