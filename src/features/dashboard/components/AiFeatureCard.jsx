import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import styles from './AiFeatureCard.module.css'

export default function AiFeatureCard() {
  return (
    <section className={styles.card}>
      <div className={styles.copy}>
        <h2>Speed Up Your Data With AI Features</h2>
        <p>Add and boost your data requirement</p>
      </div>
      <div className={styles.inner}>
        <span className={styles.icon}>
          <Icon name="user" size={18} />
        </span>
        <div>
          <h3>Employee Activity</h3>
          <p>AI will manage your employee activity real-time automatically.</p>
          <Button variant="secondary" size="sm">
            Add Features
          </Button>
        </div>
      </div>
      <span className={styles.bolt} aria-hidden="true">
        <Icon name="bolt" size={18} />
      </span>
    </section>
  )
}
