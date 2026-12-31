import { apiClient } from '../../../services/api/api-client'
import { endpoints } from '../../../services/api/endpoints'

export function fieldErrors(error) {
  const errors = {}
  for (const detail of error?.details ?? []) {
    if (detail?.field && !errors[detail.field]) errors[detail.field] = detail.message
  }
  return errors
}

/** Normalize HH:MM, H:MM, or HH:MM:SS from <input type="time"> for the API clock regex. */
export function normalizeClock(value) {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  const match = /^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/.exec(trimmed)
  if (!match) return trimmed
  const hours = Number(match[1])
  if (hours > 23) return trimmed
  return `${String(hours).padStart(2, '0')}:${match[2]}`
}

function wholeHours(value) {
  const hours = Number(value)
  if (!Number.isFinite(hours)) return null
  return Math.trunc(hours)
}

/** Shape the PATCH body the Nest DTO expects (HH:MM clocks, integer hours). */
export function prepareMachineRulesPatch(body) {
  return {
    lateAfter: normalizeClock(body.lateAfter),
    lateArrivalAfter: normalizeClock(body.lateArrivalAfter),
    lateDepartureAfter: normalizeClock(body.lateDepartureAfter),
    halfDayMinHours: wholeHours(body.halfDayMinHours),
    fullDayMinHours: wholeHours(body.fullDayMinHours),
    overtimeAfterHours: wholeHours(body.overtimeAfterHours),
    editDeadlineDay: wholeHours(body.editDeadlineDay),
  }
}

export function saveErrorMessage(error, fallback = 'Could not save attendance rules.') {
  const details = error?.details ?? []
  const messages = [...new Set(details.map((detail) => detail?.message).filter(Boolean))]
  if (messages.length > 0) {
    return messages.join(' ')
  }
  return error?.message || fallback
}

export async function getMachineAttendanceRules() {
  const { data } = await apiClient(endpoints.attendanceMachineRules)
  return data ?? {}
}

export async function patchMachineAttendanceRules(body) {
  return apiClient(endpoints.attendanceMachineRules, {
    method: 'PATCH',
    body: prepareMachineRulesPatch(body),
  })
}