import Icon from '../../../components/common/Icon'
import { groupNotifications } from '../services/notificationService'
import styles from './NotificationFeed.module.css'

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'check-in', label: 'Check-in' },
  { id: 'check-out', label: 'Check-out' },
  { id: 'project', label: 'Updates' },
]

export default function NotificationFeed({ notifications, counts, tab, onTabChange, onSelect, selectedId }) {
  const groups = groupNotifications(notifications)

  return (
    <section className={styles.board}>
      <div className={styles.tabs} role="tablist" aria-label="Notification views">
        {tabs.map((item) => {
          const selected = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`${styles.tab} ${selected ? styles.tabActive : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              {item.label}
              <span className={styles.count}>{counts[item.id]}</span>
            </button>
          )
        })}
      </div>

      {groups.length === 0 ? (
        <p className={styles.empty}>No notifications match this view.</p>
      ) : (
        groups.map((group) => (
          <div key={group.day} className={styles.group}>
            <h2>{group.day}</h2>
            <ol>
              {group.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`${styles.item} ${selectedId === item.id ? styles.selected : ''}`}
                    onClick={() => onSelect(item)}
                  >
                    <span className={`${styles.icon} ${styles[item.tone]}`}>
                      <Icon name={item.icon} size={14} />
                    </span>
                    <span className={styles.copy}>
                      <span className={styles.message}>{item.message}</span>
                      <span className={styles.time}>{item.time}</span>
                    </span>
                    {item.unread ? <span className={styles.unread}>Unread</span> : null}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))
      )}
    </section>
  )
}
