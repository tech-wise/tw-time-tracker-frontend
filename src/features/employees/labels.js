export const employmentStatusLabels = {
  PERMANENT: 'Permanent',
  CONTRACT: 'Contract',
  PROBATION: 'Probation',
  TERMINATED: 'Terminated',
  RESIGNED: 'Resigned',
}

export const startingStatuses = ['PERMANENT', 'CONTRACT', 'PROBATION']

export const employmentStatuses = Object.keys(employmentStatusLabels)

export function statusLabel(status) {
  return employmentStatusLabels[status] ?? status ?? ''
}

export function employeeName(employee) {
  return `${employee?.firstName ?? ''} ${employee?.lastName ?? ''}`.trim()
}

export const exceptionTypeLabels = {
  SKIP_PAYROLL: 'Exclude from payroll',
  ATTENDANCE_WITHOUT_TIMES: 'Attendance without check-in/out',
  NO_ATTENDANCE: 'No attendance required (leave only)',
}

export const exceptionTypes = Object.keys(exceptionTypeLabels)

export function exceptionTypeLabel(type) {
  return exceptionTypeLabels[type] ?? type ?? ''
}

export function exceptionIsActiveOn(exception, date) {
  if (!exception?.startsOn || !date) return false
  if (exception.startsOn > date) return false
  if (exception.endsOn && exception.endsOn < date) return false
  return true
}
