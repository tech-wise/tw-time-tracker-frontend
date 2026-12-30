export const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  // { id: 'notifications', label: 'Notifications', to: '/notifications', icon: 'bell' },
]

export const managementNav = [
  { id: 'department', label: 'Departments', to: '/departments', icon: 'building', permission: 'departments.read' },
  { id: 'roles', label: 'Roles', to: '/roles', icon: 'shield', permission: 'roles.read' },
  { id: 'employee', label: 'Employees', to: '/employees', icon: 'user', permission: 'employees.read' },
  { id: 'attendance-log', label: 'Marked Attendance logs', to: '/attendance-log', icon: 'marked-log', permission: 'attendance.read' },
  { id: 'unmarked-attendance', label: 'Unmarked Attendance', to: '/unmarked-attendance', icon: 'unmarked', permission: 'attendance.manage' },
  { id: 'holidays', label: 'Holidays', to: '/holidays', icon: 'holiday', permission: 'attendance.manage' },
  // { id: 'payroll', label: 'Payroll', to: '/payroll', icon: 'file', permission: 'salary.read' },
]

export const otherNav = [
  { id: 'settings', label: 'Settings', to: '/account', icon: 'settings' },
  { id: 'attendance-rules', label: 'Attendance rules', to: '/settings/attendance-rules', icon: 'settings', adminOnly: true },
]