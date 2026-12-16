import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

export async function listPayrollPeriods() {
  const { data } = await apiClient(endpoints.payrollPeriods)
  return Array.isArray(data?.items) ? data.items : []
}

export async function getPayrollPeriod(id) {
  const { data } = await apiClient(endpoints.payrollPeriod(id))
  return data
}

export function createPayrollPeriod({ year, month }) {
  return apiClient(endpoints.payrollPeriods, {
    method: 'POST',
    body: { year: Number(year), month: Number(month) },
  })
}

export function recalculatePayrollPeriod(id) {
  return apiClient(endpoints.payrollRecalculate(id), { method: 'POST' })
}

export function finalizePayrollPeriod(id) {
  return apiClient(endpoints.payrollFinalize(id), { method: 'POST' })
}
