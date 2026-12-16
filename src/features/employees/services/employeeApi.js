import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

function withQuery(path, params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `${path}?${query}` : path
}

export async function listEmployees({ page, pageSize, departmentId, employmentStatus, search } = {}) {
  const { data } = await apiClient(withQuery(endpoints.employees, { page, pageSize, departmentId, employmentStatus, search }))
  return data ?? { items: [], page, pageSize, total: 0 }
}

export async function getEmployee(id) {
  const { data } = await apiClient(endpoints.employee(id))
  return data
}

export async function listStatusHistory(id) {
  const { data } = await apiClient(endpoints.employeeStatusHistory(id))
  return Array.isArray(data?.items) ? data.items : []
}

function employeeBody(values, { creating }) {
  const body = {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    departmentId: values.departmentId,
    joiningDate: values.joiningDate,
    phoneNumber: values.phoneNumber.trim() ? values.phoneNumber.trim() : null,
    designation: values.designation.trim() ? values.designation.trim() : null,
  }
  if (creating) {
    body.employeeId = values.employeeId.trim().toUpperCase()
    body.employmentStatus = values.employmentStatus
    body.isAdmin = Boolean(values.isAdmin)
  }
  return body
}

function withAvatar(path, method, values, file, creating) {
  const data = new FormData()
  const fields = employeeBody(values, { creating })
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue
    data.append(key, typeof value === 'boolean' ? String(value) : String(value))
  }
  if (file) data.append('avatar', file)
  return apiClient(path, { method, formData: data })
}

export function createEmployee(values, file) {
  if (file) return withAvatar(endpoints.employees, 'POST', values, file, true)
  return apiClient(endpoints.employees, { method: 'POST', body: employeeBody(values, { creating: true }) })
}

export async function updateEmployee(id, values, file) {
  const result = await apiClient(endpoints.employee(id), {
    method: 'PATCH',
    body: employeeBody(values, { creating: false }),
  })
  if (!file) return result
  const avatar = await apiClient(endpoints.employee(id), { method: 'PATCH', formData: (() => {
    const data = new FormData()
    data.append('avatar', file)
    return data
  })() })
  return avatar.message ? avatar : result
}

export function changeEmployeeStatus({ id, status, effectiveDate, reason }) {
  return apiClient(endpoints.employeeStatus(id), {
    method: 'POST',
    body: {
      status,
      ...(effectiveDate ? { effectiveDate } : {}),
      ...(reason?.trim() ? { reason: reason.trim() } : {}),
    },
  })
}

export function deleteEmployee(id) {
  return apiClient(endpoints.employee(id), { method: 'DELETE' })
}

export async function getSalaryRate(id) {
  const { data } = await apiClient(endpoints.employeeSalaryRate(id))
  return data
}

export function setSalaryRate({ id, amount, currencyCode, effectiveFrom }) {
  return apiClient(endpoints.employeeSalaryRate(id), {
    method: 'PUT',
    body: {
      amount,
      ...(currencyCode ? { currencyCode } : {}),
      ...(effectiveFrom ? { effectiveFrom } : {}),
    },
  })
}
