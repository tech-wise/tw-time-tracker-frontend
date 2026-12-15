import Icon from '../Icon'
import styles from './Select.module.css'

export default function Select({
  id,
  label,
  value,
  onChange,
  options,
  variant = 'default',
}) {
  return (
    <div className={`${styles.field} ${styles[variant]}`}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <div className={styles.control}>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size={14} />
      </div>
    </div>
  )
}
