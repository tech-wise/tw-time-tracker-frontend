export const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { id: 'notifications', label: 'Notification', to: '/notifications', icon: 'bell' },
]

export const managementNav = [
  { id: 'department', label: 'Department', to: '/departments', icon: 'building' },
  { id: 'employee', label: 'Employee', to: '/employees', icon: 'user' },
  { id: 'attendance', label: 'Attendance', icon: 'calendar' },
]

export const otherNav = [
  { id: 'settings', label: 'Settings', icon: 'settings' },
]

export const roleOptions = [
  { value: 'admin', label: 'Admin View' },
  { value: 'manager', label: 'Manager View' },
  { value: 'employee', label: 'Employee View' },
]
