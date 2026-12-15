const days = [
  { id: 'mon', date: 'Mon, 12 Mar', clockIn: '08:00', clockOut: '17:10' },
  { id: 'tue', date: 'Tue, 13 Mar', clockIn: '08:15', clockOut: '17:45' },
  { id: 'wed', date: 'Wed, 14 Mar', clockIn: '08:01', clockOut: '17:32' },
  { id: 'thu', date: 'Thu, 15 Mar', clockIn: '08:23', clockOut: '17:05' },
  { id: 'fri', date: 'Fri, 16 Mar', clockIn: '08:12', clockOut: '17:01' },
  { id: 'sat', date: 'Sat, 17 Mar', weekend: true },
  { id: 'sun', date: 'Sun, 18 Mar', weekend: true },
]

export function getAttendanceDetail(employee) {
  return {
    employee,
    status: 'Presents Today',
    hoursPerWeek: '40 hours',
    hoursWorked: '39 hours 57 minutes',
    overtime: '1 hour 15 minutes',
    negativeHours: '-39 minutes',
    weekLabel: 'Week 3 of March',
    rangeLabel: '12 - 18 March 2024',
    days,
    activities: [
      {
        id: 'out',
        text: `${employee.name} checked out from Desktop Devices`,
        time: '17:25',
        tone: 'out',
        icon: 'arrow-out',
      },
      {
        id: 'project',
        text: `${employee.name} updated “BIGG Projects”`,
        time: '13:12',
        tone: 'project',
        icon: 'folder',
      },
      {
        id: 'in',
        text: `${employee.name} checked in from Desktop Devices`,
        time: '08:12',
        tone: 'in',
        icon: 'arrow-in',
      },
    ],
  }
}
