export const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { id: 'notifications', label: 'Notification', to: '/notifications', icon: 'bell' },
]

export const managementNav = [
  { id: 'project', label: 'Project', icon: 'folder' },
  { id: 'department', label: 'Department', to: '/departments', icon: 'building' },
  { id: 'employee', label: 'Employee', to: '/employees', icon: 'user' },
  { id: 'clients', label: 'Clients', icon: 'users' },
  { id: 'attendance', label: 'Attendance', icon: 'calendar' },
  { id: 'breaks', label: 'Break Times', icon: 'coffee' },
  { id: 'timesheet', label: 'Timesheet', icon: 'file' },
]

export const otherNav = [
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'help', label: 'Help Center', icon: 'help' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
]

export const roleOptions = [
  { value: 'admin', label: 'Admin View' },
  { value: 'manager', label: 'Manager View' },
  { value: 'employee', label: 'Employee View' },
]
