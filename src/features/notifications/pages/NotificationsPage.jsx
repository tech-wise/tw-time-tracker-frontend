import { styled } from '@mui/material/styles'
import { useMemo, useState } from 'react'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import NotificationDetail from '../components/NotificationDetail'
import NotificationFeed from '../components/NotificationFeed'
import {
  filterNotifications,
  getNotifications,
  getNotificationStats,
} from '../services/notificationService'

const Page = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

const Stats = styled('section')({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 14,
  '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  '@media (max-width: 640px)': { gridTemplateColumns: '1fr' },
})

export default function NotificationsPage() {
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const notifications = useMemo(() => getNotifications(), [])
  const stats = useMemo(() => getNotificationStats(notifications), [notifications])
  const visible = useMemo(
    () => filterNotifications(notifications, { tab }),
    [notifications, tab],
  )
  const counts = useMemo(
    () => ({
      all: notifications.length,
      unread: notifications.filter((item) => item.unread).length,
      'check-in': notifications.filter((item) => item.type === 'check-in').length,
      'check-out': notifications.filter((item) => item.type === 'check-out').length,
      project: notifications.filter((item) => item.type === 'project').length,
    }),
    [notifications],
  )

  return (
    <Page>
      <Stats aria-label="Notification summary">
        {stats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </Stats>

      <NotificationFeed
        notifications={visible}
        counts={counts}
        tab={tab}
        onTabChange={setTab}
        onSelect={setSelected}
        selectedId={selected?.id}
      />

      <Modal open={Boolean(selected)} title="Notification" onClose={() => setSelected(null)}>
        {selected ? <NotificationDetail notification={selected} /> : null}
      </Modal>
    </Page>
  )
}
