import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

export async function getMachineAttendanceRules() {
  const { data } = await apiClient(endpoints.attendanceMachineRules)
  return data ?? {}
}

export async function patchMachineAttendanceRules(body) {
  return apiClient(endpoints.attendanceMachineRules, {
    method: 'PATCH',
    body,
  })
}