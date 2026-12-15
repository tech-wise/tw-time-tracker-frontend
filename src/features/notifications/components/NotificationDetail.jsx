import Icon from '../../../components/common/Icon'
import styles from './NotificationDetail.module.css'

const fields = [
  { label: 'Employee', key: 'name' },
  { label: 'Type', key: 'label' },
  { label: 'When', key: 'when' },
  { label: 'Source', key: 'source' },
  { label: 'Status', key: 'status' },
]

export default function NotificationDetail({ notification }) {
  const detail = {
    ...notification,
    when: `${notification.day} · ${notification.time}`,
    status: notification.unread ? 'Unread' : 'Read',
  }

  return (
    <div className={styles.detail}>
      <div className={styles.summary}>
        <span className={`${styles.icon} ${styles[notification.tone]}`}>
          <Icon name={notification.icon} size={16} />
        </span>
        <p>{notification.message}</p>
      </div>

      <dl className={styles.fields}>
        {fields.map((field) => (
          <div key={field.key} className={styles.field}>
            <dt>{field.label}</dt>
            <dd className={field.key === 'status' && notification.unread ? styles.unread : undefined}>
              {detail[field.key]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
