import styles from './Input.module.css'

export default function Input({
  id,
  label,
  labelAction = null,
  error,
  icon = null,
  trailing = null,
  className = '',
  ...props
}) {
  return (
    <div className={`${styles.field} ${className}`.trim()}>
      {label || labelAction ? (
        <div className={styles.labelRow}>
          {label ? <label htmlFor={id}>{label}</label> : <span />}
          {labelAction}
        </div>
      ) : null}
      <div className={`${styles.control} ${error ? styles.invalid : ''}`}>
        {icon ? <span className={styles.icon}>{icon}</span> : null}
        <input id={id} aria-invalid={Boolean(error)} {...props} />
        {trailing}
      </div>
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  )
}
