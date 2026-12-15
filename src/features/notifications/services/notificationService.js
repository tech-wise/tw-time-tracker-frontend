import { employees } from '../../../constants/dashboard'

const people = Object.fromEntries(employees.map((employee) => [employee.name, employee]))

const typeMeta = {
  'check-in': {
    label: 'Check-in',
    action: 'checked in from Desktop Devices',
    source: 'Desktop Devices',
    icon: 'arrow-in',
    tone: 'in',
  },
  'check-out': {
    label: 'Check-out',
    action: 'checked out from Desktop Devices',
    source: 'Desktop Devices',
    icon: 'arrow-out',
    tone: 'out',
  },
  project: {
    label: 'Project update',
    action: 'updated “BIGG Projects”',
    source: 'BIGG Projects',
    icon: 'folder',
    tone: 'project',
  },
}

const events = [
  ['Kierra Gouse', 'check-out', 'Today', '17:25', true],
  ['Martin Vaccaro', 'project', 'Today', '13:12', true],
  ['Livia Botosh', 'check-in', 'Today', '08:12', true],
  ['Ruben Rosser', 'check-out', 'Today', '17:40', true],
  ['Wilson Stanton', 'check-in', 'Today', '08:04', true],
  ['Talan Rosser', 'project', 'Today', '11:18', true],
  ['Kaylynn Bergson', 'check-out', 'Today', '16:55', true],
  ['Abram Culhane', 'check-in', 'Today', '08:41', true],
  ['Martin Franci', 'check-out', 'Yesterday', '17:10', true],
  ['Livia Curtis', 'project', 'Yesterday', '14:02', true],
  ['Kierra Gouse', 'check-in', 'Yesterday', '08:07', true],
  ['Martin Vaccaro', 'check-out', 'Yesterday', '18:01', true],
  ['Livia Botosh', 'project', 'Yesterday', '10:22', true],
  ['Ruben Rosser', 'check-in', 'Yesterday', '08:16', true],
  ['Wilson Stanton', 'check-out', 'Yesterday', '17:33', true],
  ['Talan Rosser', 'check-in', 'Yesterday', '08:28', true],
  ['Kaylynn Bergson', 'project', '13 Dec', '15:44', true],
  ['Abram Culhane', 'check-out', '13 Dec', '17:05', true],
  ['Martin Franci', 'check-in', '13 Dec', '08:51', true],
  ['Livia Curtis', 'check-out', '13 Dec', '16:20', true],
  ['Kierra Gouse', 'project', '13 Dec', '12:06', true],
  ['Martin Vaccaro', 'check-in', '13 Dec', '08:19', true],
  ['Livia Botosh', 'check-out', '13 Dec', '17:48', true],
  ['Ruben Rosser', 'project', '13 Dec', '09:30', false],
  ['Wilson Stanton', 'project', '13 Dec', '11:05', false],
  ['Talan Rosser', 'check-out', '13 Dec', '17:12', false],
  ['Kaylynn Bergson', 'check-in', '13 Dec', '08:22', false],
]

const dayOrder = ['Today', 'Yesterday', '13 Dec']

export function getNotifications() {
  return events.map(([name, type, day, time, unread], index) => {
    const meta = typeMeta[type]
    return {
      id: String(index + 1),
      ...people[name],
      type,
      day,
      time,
      unread,
      label: meta.label,
      source: meta.source,
      icon: meta.icon,
      tone: meta.tone,
      message: `${name} ${meta.action}`,
    }
  })
}

export function getUnreadCount() {
  return getNotifications().filter((item) => item.unread).length
}

export function getNotificationStats(notifications) {
  const count = (type) => notifications.filter((item) => item.type === type).length

  return [
    { id: 'unread', label: 'Unread', value: String(getUnreadCount()), hint: 'Need a look', tone: 'warning' },
    { id: 'today', label: 'Today', value: String(notifications.filter((item) => item.day === 'Today').length), hint: 'Since this morning', tone: 'default' },
    { id: 'check-in', label: 'Check-ins', value: String(count('check-in')), hint: 'Desktop devices', tone: 'positive' },
    { id: 'check-out', label: 'Check-outs', value: String(count('check-out')), hint: 'Desktop devices', tone: 'negative' },
  ]
}

export function filterNotifications(notifications, { query = '', tab = 'all' } = {}) {
  const term = query.trim().toLowerCase()

  return notifications.filter((item) => {
    const matchesTab =
      tab === 'all' ||
      (tab === 'unread' && item.unread) ||
      item.type === tab
    if (!matchesTab) return false
    if (!term) return true
    return [item.message, item.name, item.source, item.label].join(' ').toLowerCase().includes(term)
  })
}

export function groupNotifications(notifications) {
  return dayOrder
    .map((day) => ({
      day,
      items: notifications.filter((item) => item.day === day),
    }))
    .filter((group) => group.items.length > 0)
}
