import Icon from '../Icon'
import styles from './DispatchDialog.module.css'

const tones = {
  success: { label: 'Success', icon: 'check' },
  error: { label: 'Error', icon: 'close' },
  warning: { label: 'Warning', icon: 'alert' },
  info: { label: 'Notice', icon: 'info' },
}

export default function DispatchDialog({ items, onDismiss }) {
  if (items.length === 0) return null

  return (
    <div className={styles.viewport} aria-live="polite">
      {items.map((item) => {
        const tone = tones[item.type] ?? tones.info
        return (
          <div
            key={item.id}
            className={`${styles.dialog} ${styles[item.type] ?? styles.info}`}
            role={item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'}
          >
            <span className={styles.mark} aria-hidden="true">
              <Icon name={tone.icon} size={16} />
            </span>
            <p>{item.message}</p>
            <button type="button" className={styles.close} aria-label={`Dismiss ${tone.label.toLowerCase()}`} onClick={() => onDismiss(item.id)}>
              <Icon name="close" size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
