export const dashboardStats = [
  {
    id: 'present',
    label: 'Present today',
    value: '123',
    hint: 'of 150 employees',
    tone: 'positive',
  },
  {
    id: 'absent',
    label: 'Absent',
    value: '27',
    hint: 'of 150 employees',
    tone: 'negative',
  },
  {
    id: 'hours',
    label: 'Hours this week',
    value: '39h 57m',
    hint: 'of a 40 hour week',
    tone: 'default',
  },
  {
    id: 'overtime',
    label: 'Overtime this week',
    value: '1h 15m',
    hint: 'Negative hours −39m',
    tone: 'warning',
  },
]

export const employees = [
  { id: '5433', initials: 'KG', name: 'Kierra Gouse', tone: 'purple', role: 'Employee' },
  { id: '5489', initials: 'MV', name: 'Martin Vaccaro', tone: 'violet', role: 'Employee' },
  { id: '5478', initials: 'LB', name: 'Livia Botosh', tone: 'blue', role: 'Employee' },
  { id: '5340', initials: 'AC', name: 'Abram Culhane', tone: 'pink', role: 'Employee' },
  { id: '5330', initials: 'RR', name: 'Ruben Rosser', tone: 'lavender', role: 'Employee' },
  { id: '5354', initials: 'WS', name: 'Wilson Stanton', tone: 'green', role: 'Employee' },
  { id: '5343', initials: 'TR', name: 'Talan Rosser', tone: 'purple', role: 'Employee' },
  { id: '5342', initials: 'KB', name: 'Kaylynn Bergson', tone: 'lime', role: 'Employee' },
  { id: '5340', initials: 'MF', name: 'Martin Franci', tone: 'mint', role: 'Employee' },
  { id: '5338', initials: 'LC', name: 'Livia Curtis', tone: 'cyan', role: 'Employee' },
]

export const attendanceTabs = [
  { id: 'attendance', label: 'Attendance', count: '123/150' },
  { id: 'absence', label: 'Absence', count: '27/150' },
  { id: 'day-off', label: 'Day-Off Request' },
]

export const devices = [
  'Reception',
  'Main Entrance',
  'Floor 1 Gate',
  'Floor 2 Gate',
  'Studio',
  'Meeting Room',
  'Cafeteria',
  'Warehouse',
]
