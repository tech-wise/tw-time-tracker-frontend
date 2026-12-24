import { PAGE_SIZE } from '../../../config/pagination'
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

export async function listAttendanceStatuses() {
  const { data } = await apiClient(endpoints.attendanceStatuses)
  return Array.isArray(data) ? data : []
}

export async function listDailyAttendance({ date, departmentIds, employeeIds, statuses, search, page, pageSize }) {
  const { data } = await apiClient(
    withQuery(endpoints.attendance, { date, departmentIds, employeeIds, statuses, search, page, pageSize }),
  )
  return data ?? { date: date ?? '', items: [], page, pageSize, total: 0 }
}

export async function listUnmarkedAttendance({ from, to, departmentIds, employeeIds, search, page, pageSize, sortBy, sortDir } = {}) {
  const { data } = await apiClient(
    withQuery(endpoints.attendanceUnmarked, { from, to, departmentIds, employeeIds, search, page, pageSize, sortBy, sortDir }),
  )
  return data ?? { from: from ?? '', to: to ?? '', items: [], page, pageSize, total: 0 }
}

export async function listAttendanceLog({ from, to, departmentIds, employeeIds, statuses, search, page, pageSize, sortBy, sortDir } = {}) {
  const { data } = await apiClient(
    withQuery(endpoints.attendanceLog, { from, to, departmentIds, employeeIds, statuses, search, page, pageSize, sortBy, sortDir }),
  )
  return data ?? { from: from ?? '', to: to ?? '', items: [], page, pageSize, total: 0 }
}

export async function getDashboardSummary({ period = 'today', from, to } = {}) {
  const { data } = await apiClient(withQuery(endpoints.attendanceDashboardSummary, { period, from, to }))
  return (
    data ?? {
      period,
      from: from ?? '',
      to: to ?? '',
      asOf: '',
      cards: [],
      coveragePercent: null,
      punctualityPercent: null,
      healthPercent: null,
      mix: [],
      extraDays: { from: from ?? '', to: to ?? '', items: [], series: [] },
    }
  )
}

export async function getDashboardCardEmployees({ period, card, from, to, page = 1, pageSize = PAGE_SIZE, sortBy, sortDir }) {
  const { data } = await apiClient(
    withQuery(endpoints.attendanceDashboardEmployees, { period, card, from, to, page, pageSize, sortBy, sortDir }),
  )
  return data ?? { period, card, from: from ?? '', to: to ?? '', asOf: '', page, pageSize, total: 0, items: [] }
}

export async function getDashboardInsights({ period = 'this_week', from, to } = {}) {
  const { data } = await apiClient(withQuery(endpoints.attendanceDashboardInsights, { period, from, to }))
  return (
    data ?? {
      period,
      from: from ?? '',
      to: to ?? '',
      averageArrivalMinutes: null,
      averageDepartureMinutes: null,
      averageDurationMinutes: null,
      series: [],
    }
  )
}

export async function getDashboardInsightEmployees({ period, metric, from, to, page = 1, pageSize = PAGE_SIZE, sortBy, sortDir }) {
  const { data } = await apiClient(
    withQuery(endpoints.attendanceDashboardInsightEmployees, { period, metric, from, to, page, pageSize, sortBy, sortDir }),
  )
  return data ?? { period, metric, from: from ?? '', to: to ?? '', page, pageSize, total: 0, items: [] }
}

export async function listEmployeeAttendance(employeeId, { from, to } = {}) {
  const { data } = await apiClient(withQuery(endpoints.employeeAttendance(employeeId), { from, to }))
  return data
}

export function markAttendance({ employeeId, date, status, note, checkInTime, checkOutTime }) {
  const body = { status, note }
  if (checkInTime && checkOutTime) {
    body.checkInTime = checkInTime
    body.checkOutTime = checkOutTime
  }
  return apiClient(endpoints.employeeAttendanceDay(employeeId, date), {
    method: 'PUT',
    body,
  })
}

export function unmarkAttendance({ employeeId, date }) {
  return apiClient(endpoints.employeeAttendanceDay(employeeId, date), { method: 'DELETE' })
}

export async function listAttendanceComments(employeeId, date) {
  const { data } = await apiClient(endpoints.attendanceComments(employeeId, date))
  return Array.isArray(data?.items) ? data.items : []
}

export function addAttendanceComment({ employeeId, date, body }) {
  return apiClient(endpoints.attendanceComments(employeeId, date), {
    method: 'POST',
    body: { body },
  })
}

export function updateAttendanceComment({ employeeId, date, commentId, body }) {
  return apiClient(endpoints.attendanceComment(employeeId, date, commentId), {
    method: 'PATCH',
    body: { body },
  })
}

export function deleteAttendanceComment({ employeeId, date, commentId }) {
  return apiClient(endpoints.attendanceComment(employeeId, date, commentId), { method: 'DELETE' })
}
