export function monthStart(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate ?? '')) return ''
  return `${isoDate.slice(0, 8)}01`
}

export function formatIsoDate(value) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export const COMPANY_TIME_ZONE = 'Asia/Karachi'
export const OFFICE_START = '09:00'
export const OFFICE_END = '18:00'

export function formatClock(value, timeZone = COMPANY_TIME_ZONE) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  let hour = parts.find((part) => part.type === 'hour')?.value ?? '00'
  const minute = parts.find((part) => part.type === 'minute')?.value ?? '00'
  if (hour === '24') hour = '00'
  return `${hour}:${minute}`
}

export function clockInputValue(value) {
  const clock = formatClock(value)
  return clock === '—' ? '' : clock
}

export function nowClockInZone(timeZone = COMPANY_TIME_ZONE) {
  return formatClock(new Date().toISOString(), timeZone)
}

/** Keep an HH:MM value from going past `max`. Empty stays empty. */
export function clampClockToMax(value, max) {
  if (!value || !max) return value
  return value > max ? max : value
}

/** Default check-out for a mark. Today cannot default past the current company clock. */
export function defaultCheckOutTime(date, today = todayInZone(), nowClock = nowClockInZone()) {
  if (date === today && nowClock < OFFICE_END) return nowClock
  return OFFICE_END
}

export function formatStamp(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function employeeName(employee) {
  return `${employee?.firstName ?? ''} ${employee?.lastName ?? ''}`.trim()
}

const tones = {
  FULL_ONSITE: { background: 'var(--app-status-full-onsite-bg)', color: 'var(--app-status-full-onsite-color)' },
  HALF_ONSITE: { background: 'var(--app-status-half-onsite-bg)', color: 'var(--app-status-half-onsite-color)' },
  HALF_WFH: { background: 'var(--app-status-half-wfh-bg)', color: 'var(--app-status-half-wfh-color)' },
  FULL_WFH: { background: 'var(--app-status-full-wfh-bg)', color: 'var(--app-status-full-wfh-color)' },
  LEAVE: { background: 'var(--app-status-leave-bg)', color: 'var(--app-status-leave-color)' },
  HALF_ONSITE_HALF_WFH: {
    background: 'var(--app-status-half-onsite-half-wfh-bg)',
    color: 'var(--app-status-half-onsite-half-wfh-color)',
  },
}

export function statusTone(status) {
  return tones[status] ?? { background: 'var(--app-status-neutral-bg)', color: 'var(--app-status-neutral-color)' }
}

export function sourceLabel(source) {
  if (source === 'DEVICE') return 'Device'
  if (source === 'MANUAL') return 'Manual'
  return ''
}

/** Last inclusive day (YYYY-MM-DD) when a mark for `isoDate` may still be edited — 2nd of the following month. */
export function unmarkedEditDeadline(isoDate, graceDay = 2) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate ?? '')) return ''
  const year = Number(isoDate.slice(0, 4))
  const month = Number(isoDate.slice(5, 7))
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(graceDay).padStart(2, '0')}`
}

export function todayInZone(timeZone = COMPANY_TIME_ZONE) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

function parseUtcDate(isoDate) {
  return new Date(`${isoDate}T00:00:00.000Z`)
}

export function addDays(isoDate, days) {
  const next = new Date(parseUtcDate(isoDate).getTime() + days * 24 * 60 * 60 * 1000)
  return next.toISOString().slice(0, 10)
}

/** Monday = 0 … Sunday = 6 for a YYYY-MM-DD calendar date. */
function mondayOffset(isoDate) {
  return (parseUtcDate(isoDate).getUTCDay() + 6) % 7
}

export function weekRangeContaining(isoDate) {
  const from = addDays(isoDate, -mondayOffset(isoDate))
  return { from, to: addDays(from, 6) }
}

export function monthRangeContaining(isoDate) {
  const year = Number(isoDate.slice(0, 4))
  const month = Number(isoDate.slice(5, 7))
  const first = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { from: first, to: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}` }
}

export function previousMonthRange(isoDate) {
  const year = Number(isoDate.slice(0, 4))
  const month = Number(isoDate.slice(5, 7))
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  return monthRangeContaining(`${prevYear}-${String(prevMonth).padStart(2, '0')}-15`)
}

/** Duration presets for attendance filters. This week / this month run from period start through today. */
export function attendanceLogDurationOptions(today = todayInZone()) {
  const thisWeekStart = weekRangeContaining(today).from
  const lastWeekStart = addDays(thisWeekStart, -7)
  const lastWeek = { from: lastWeekStart, to: addDays(lastWeekStart, 6) }
  const thisMonthStart = monthRangeContaining(today).from
  const lastMonth = previousMonthRange(today)
  const thisWeek = { from: thisWeekStart, to: today }
  const thisMonth = { from: thisMonthStart, to: today }
  return [
    { value: 'today', label: `Today (${formatIsoDate(today)})`, from: today, to: today },
    {
      value: 'this_week',
      label: `This week (${formatIsoDate(thisWeek.from)} – ${formatIsoDate(thisWeek.to)})`,
      from: thisWeek.from,
      to: thisWeek.to,
    },
    {
      value: 'last_week',
      label: `Last week (${formatIsoDate(lastWeek.from)} – ${formatIsoDate(lastWeek.to)})`,
      from: lastWeek.from,
      to: lastWeek.to,
    },
    {
      value: 'this_month',
      label: `This month (${formatIsoDate(thisMonth.from)} – ${formatIsoDate(thisMonth.to)})`,
      from: thisMonth.from,
      to: thisMonth.to,
    },
    {
      value: 'last_month',
      label: `Last month (${formatIsoDate(lastMonth.from)} – ${formatIsoDate(lastMonth.to)})`,
      from: lastMonth.from,
      to: lastMonth.to,
    },
    { value: 'custom', label: 'Custom', from: '', to: '' },
  ]
}

export function isAttendanceDateLocked(isoDate, today = todayInZone()) {
  const deadline = unmarkedEditDeadline(isoDate)
  return Boolean(deadline) && today > deadline
}

export const DEFAULT_HALF_DAY_MIN_HOURS = 3
export const DEFAULT_FULL_DAY_MIN_HOURS = 6

const FULL_DAY_MARK_STATUSES = new Set(['FULL_ONSITE', 'FULL_WFH', 'HALF_ONSITE_HALF_WFH', 'LEAVE'])
const HALF_DAY_MARK_STATUSES = new Set(['HALF_ONSITE', 'HALF_WFH', 'LEAVE'])
const LEAVE_MARK_STATUSES = new Set(['LEAVE'])

function clockMinutes(value) {
  if (!/^\d{2}:\d{2}$/.test(value ?? '')) return null
  const [hours, minutes] = value.split(':').map(Number)
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null
  return hours * 60 + minutes
}

/** Hours between two HH:MM clock times. Null when either time is missing or check-out is not later. */
export function clockDurationHours(checkInTime, checkOutTime) {
  const start = clockMinutes(checkInTime)
  const end = clockMinutes(checkOutTime)
  if (start == null || end == null || end <= start) return null
  return (end - start) / 60
}

function ruleHours(value, fallback) {
  const hours = Number(value)
  return Number.isFinite(hours) ? hours : fallback
}

/**
 * Manual mark statuses allowed for a worked span, using the saved half-day and full-day minimums.
 * Leave is always included. A missing span leaves every status available.
 */
export function statusesForWorkedHours(statuses, hours, rules = {}) {
  if (!Array.isArray(statuses) || hours == null) return statuses ?? []
  const halfDayMinHours = ruleHours(rules.halfDayMinHours, DEFAULT_HALF_DAY_MIN_HOURS)
  const fullDayMinHours = ruleHours(rules.fullDayMinHours, DEFAULT_FULL_DAY_MIN_HOURS)
  const allowed =
    hours >= fullDayMinHours ? FULL_DAY_MARK_STATUSES : hours >= halfDayMinHours ? HALF_DAY_MARK_STATUSES : LEAVE_MARK_STATUSES
  return statuses.filter((item) => allowed.has(item.status))
}
