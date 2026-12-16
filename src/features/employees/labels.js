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
