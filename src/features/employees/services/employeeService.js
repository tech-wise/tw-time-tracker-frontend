import { employees as attendanceEmployees } from '../../../constants/dashboard'

const details = {
  'Kierra Gouse': {
    title: 'Head of Marketing',
    department: 'Marketing',
    email: 'kierra.gouse@company.com',
    phone: '+1 202 555 0143',
    status: 'present',
    hoursWorked: '39h 57m',
    hoursWorkedLong: '39 hours 57 minutes',
    overtime: '1 hour 15 minutes',
    negativeHours: '-39 minutes',
  },
  'Martin Vaccaro': {
    title: 'Product Designer',
    department: 'Design',
    email: 'martin.vaccaro@company.com',
    phone: '+1 202 555 0174',
    status: 'present',
    hoursWorked: '38h 10m',
    hoursWorkedLong: '38 hours 10 minutes',
    overtime: '—',
    negativeHours: '—',
  },
  'Livia Botosh': {
    title: 'Frontend Engineer',
    department: 'Engineering',
    email: 'livia.botosh@company.com',
    phone: '+1 202 555 0118',
    status: 'present',
    hoursWorked: '40h 05m',
    hoursWorkedLong: '40 hours 5 minutes',
    overtime: '5 minutes',
    negativeHours: '—',
  },
  'Abram Culhane': {
    title: 'Account Manager',
    department: 'Sales',
    email: 'abram.culhane@company.com',
    phone: '+1 202 555 0160',
    status: 'absent',
    hoursWorked: '24h 00m',
    hoursWorkedLong: '24 hours',
    overtime: '—',
    negativeHours: '16 hours',
  },
  'Ruben Rosser': {
    title: 'Operations Lead',
    department: 'Operations',
    email: 'ruben.rosser@company.com',
    phone: '+1 202 555 0192',
    status: 'present',
    hoursWorked: '37h 40m',
    hoursWorkedLong: '37 hours 40 minutes',
    overtime: '—',
    negativeHours: '—',
  },
  'Wilson Stanton': {
    title: 'People Partner',
    department: 'People',
    email: 'wilson.stanton@company.com',
    phone: '+1 202 555 0133',
    status: 'present',
    hoursWorked: '36h 15m',
    hoursWorkedLong: '36 hours 15 minutes',
    overtime: '—',
    negativeHours: '—',
  },
  'Talan Rosser': {
    title: 'Backend Engineer',
    department: 'Engineering',
    email: 'talan.rosser@company.com',
    phone: '+1 202 555 0188',
    status: 'present',
    hoursWorked: '41h 20m',
    hoursWorkedLong: '41 hours 20 minutes',
    overtime: '1 hour 20 minutes',
    negativeHours: '—',
  },
  'Kaylynn Bergson': {
    title: 'Support Specialist',
    department: 'Operations',
    email: 'kaylynn.bergson@company.com',
    phone: '+1 202 555 0127',
    status: 'present',
    hoursWorked: '39h 05m',
    hoursWorkedLong: '39 hours 5 minutes',
    overtime: '—',
    negativeHours: '—',
  },
  'Martin Franci': {
    title: 'Finance Analyst',
    department: 'Finance',
    email: 'martin.franci@company.com',
    phone: '+1 202 555 0155',
    status: 'absent',
    hoursWorked: '16h 30m',
    hoursWorkedLong: '16 hours 30 minutes',
    overtime: '—',
    negativeHours: '23 hours 30 minutes',
  },
  'Livia Curtis': {
    title: 'Content Strategist',
    department: 'Marketing',
    email: 'livia.curtis@company.com',
    phone: '+1 202 555 0104',
    status: 'day-off',
    hoursWorked: '32h 00m',
    hoursWorkedLong: '32 hours',
    overtime: '—',
    negativeHours: '—',
  },
}

export const statusLabels = {
  present: 'Presents Today',
  absent: 'Absent',
  'day-off': 'Day off',
}

export function getEmployees() {
  return attendanceEmployees.map((employee) => ({
    ...employee,
    hoursPerWeek: '40 hours',
    ...details[employee.name],
  }))
}

export function getEmployeeStats(employees) {
  const count = (status) => employees.filter((employee) => employee.status === status).length

  return [
    { id: 'total', label: 'Employees', value: String(employees.length), hint: 'In this directory', tone: 'default' },
    { id: 'present', label: 'Present today', value: String(count('present')), hint: 'Checked in', tone: 'positive' },
    { id: 'absent', label: 'Absent', value: String(count('absent')), hint: 'Not in today', tone: 'negative' },
    { id: 'day-off', label: 'Day off', value: String(count('day-off')), hint: 'Approved leave', tone: 'default' },
  ]
}

export function filterEmployees(employees, { query = '', status = 'all' } = {}) {
  const term = query.trim().toLowerCase()

  return employees.filter((employee) => {
    const matchesStatus = status === 'all' || employee.status === status
    if (!matchesStatus) return false
    if (!term) return true

    return [employee.name, employee.id, employee.email, employee.department, employee.title]
      .join(' ')
      .toLowerCase()
      .includes(term)
  })
}
