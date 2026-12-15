import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import NotificationDetail from '../components/NotificationDetail'
import NotificationFeed from '../components/NotificationFeed'
import {
  filterNotifications,
  getNotifications,
  getNotificationStats,
} from '../services/notificationService'
import styles from './NotificationsPage.module.css'

export default function NotificationsPage() {
  const { query } = useOutletContext()
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const notifications = useMemo(() => getNotifications(), [])
  const stats = useMemo(() => getNotificationStats(notifications), [notifications])
  const visible = useMemo(
    () => filterNotifications(notifications, { query, tab }),
    [notifications, query, tab],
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
    <div className={styles.page}>
      <section className={styles.stats} aria-label="Notification summary">
        {stats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </section>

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
    </div>
  )
}
