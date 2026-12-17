export const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { id: 'notifications', label: 'Notification', to: '/notifications', icon: 'bell' },
]

export const managementNav = [
  { id: 'department', label: 'Department', to: '/departments', icon: 'building', permission: 'departments.read' },
  { id: 'roles', label: 'Roles', to: '/roles', icon: 'shield', permission: 'roles.read' },
  { id: 'employee', label: 'Employee', to: '/employees', icon: 'user', permission: 'employees.read' },
  { id: 'unmarked-attendance', label: 'Unmarked Attendance', to: '/unmarked-attendance', icon: 'calendar', permission: 'attendance.manage' },
  { id: 'attendance-log', label: 'Marked Attendance logs', to: '/attendance-log', icon: 'folder', permission: 'attendance.read' },
  { id: 'holidays', label: 'Holidays', to: '/holidays', icon: 'calendar', permission: 'attendance.manage' },
  { id: 'payroll', label: 'Payroll', to: '/payroll', icon: 'file', permission: 'salary.read' },
]

export const otherNav = [
  { id: 'settings', label: 'Settings', to: '/account', icon: 'settings' },
]