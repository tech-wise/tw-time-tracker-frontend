import styles from './StatCard.module.css'

export default function StatCard({ label, value, hint, tone = 'default' }) {
  return (
    <article className={styles.card}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {hint ? <p className={`${styles.hint} ${styles[tone]}`}>{hint}</p> : null}
    </article>
  )
}
