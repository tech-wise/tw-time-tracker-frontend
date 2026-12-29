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
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null || item === '') continue
        search.append(key, String(item))
      }
      continue
    }
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `${path}?${query}` : path
}

export async function listEmployees({ page, pageSize, departmentId, departmentIds, employmentStatus, search, sortBy, sortDir } = {}) {
  const { data } = await apiClient(
    withQuery(endpoints.employees, { page, pageSize, departmentId, departmentIds, employmentStatus, search, sortBy, sortDir }),
  )
  return data ?? { items: [], page, pageSize, total: 0 }
}

export async function getEmployee(id) {
  const { data } = await apiClient(endpoints.employee(id))
  return data
}

export async function getNextEmployeeId({ departmentId, joiningDate }) {
  const { data } = await apiClient(withQuery(endpoints.employeeNextId, { departmentId, joiningDate }))
  return data?.employeeId ?? ''
}

export async function listStatusHistory(id) {
  const { data } = await apiClient(endpoints.employeeStatusHistory(id))
  return Array.isArray(data?.items) ? data.items : []
}

export async function listEmployeeExceptions(id) {
  const { data } = await apiClient(endpoints.employeeExceptions(id))
  return Array.isArray(data?.items) ? data.items : []
}

export function createEmployeeException(id, body) {
  return apiClient(endpoints.employeeExceptions(id), { method: 'POST', body })
}

export function updateEmployeeException(id, exceptionId, body) {
  return apiClient(endpoints.employeeException(id, exceptionId), { method: 'PATCH', body })
}

export function deleteEmployeeException(id, exceptionId) {
  return apiClient(endpoints.employeeException(id, exceptionId), { method: 'DELETE' })
}

function emergencyContactBody(values) {
  const firstName = values.emergencyFirstName?.trim() ?? ''
  const lastName = values.emergencyLastName?.trim() ?? ''
  const phoneNumber = values.emergencyPhoneNumber?.trim() ?? ''
  const contactEmployeeCode = values.emergencyContactEmployeeCode?.trim() ?? ''
  const relationship = values.emergencyRelationship?.trim() ?? ''
  if (!firstName && !lastName && !phoneNumber && !contactEmployeeCode && !relationship) {
    return null
  }
  return {
    firstName: firstName || null,
    lastName: lastName || null,
    phoneNumber,
    contactEmployeeCode: contactEmployeeCode ? contactEmployeeCode.toUpperCase() : null,
    relationship: relationship || null,
  }
}

function employeeBody(values, { creating }) {
  const body = {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    departmentId: values.departmentId,
    joiningDate: values.joiningDate,
    phoneNumber: values.phoneNumber.trim() ? values.phoneNumber.trim() : null,
    designation: values.designation.trim(),
    emergencyContact: emergencyContactBody(values),
  }
  if (creating) {
    body.employeeId = values.employeeId.trim().toUpperCase()
    body.employmentStatus = values.employmentStatus
    body.isAdmin = Boolean(values.isAdmin)
    if (body.emergencyContact === null) delete body.emergencyContact
  }
  return body
}

async function uploadAvatar(path, file) {
  const data = new FormData()
  data.append('avatar', file)
  return apiClient(path, { method: 'PATCH', formData: data })
}

export async function createEmployee(values, file) {
  const result = await apiClient(endpoints.employees, { method: 'POST', body: employeeBody(values, { creating: true }) })
  if (!file) return result
  const id = result?.data?.id
  if (!id) return result
  const avatar = await uploadAvatar(endpoints.employee(id), file)
  return avatar.message ? avatar : result
}

export async function updateEmployee(id, values, file) {
  const result = await apiClient(endpoints.employee(id), {
    method: 'PATCH',
    body: employeeBody(values, { creating: false }),
  })
  if (!file) return result
  const avatar = await uploadAvatar(endpoints.employee(id), file)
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
