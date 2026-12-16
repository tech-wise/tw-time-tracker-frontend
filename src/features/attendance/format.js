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
  PRESENT: { background: '#dcfce7', color: '#15803d' },
  WORK_FROM_HOME: { background: '#e8f3fb', color: '#1460ac' },
  LEAVE: { background: '#fde8ec', color: '#e11d48' },
  HALF_DAY: { background: '#ffedd5', color: '#c2410c' },
  HALF_DAY_WORK_FROM_HOME: { background: '#e0f2fe', color: '#0369a1' },
  HALF_DAY_ON_SITE: { background: '#fef3c7', color: '#b45309' },
}

export function statusTone(status) {
  return tones[status] ?? { background: '#f3f4f6', color: '#6b7280' }
}

export function sourceLabel(source) {
  if (source === 'DEVICE') return 'Device'
  if (source === 'MANUAL') return 'Manual'
  return ''
}
