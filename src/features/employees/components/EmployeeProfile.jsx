import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import { statusLabels } from '../services/employeeService'
import styles from './EmployeeProfile.module.css'

const fields = [
  { label: 'Employee ID', key: 'id' },
  { label: 'Department', key: 'department' },
  { label: 'Email', key: 'email' },
  { label: 'Phone', key: 'phone' },
  { label: 'Hours per week', key: 'hoursPerWeek' },
  { label: 'Hours worked this week', key: 'hoursWorkedLong' },
  { label: 'Overtime this week', key: 'overtime' },
  { label: 'Negative hours this week', key: 'negativeHours', negative: true },
]

export default function EmployeeProfile({ employee }) {
  return (
    <div className={styles.profile}>
      <div className={styles.personRow}>
        <div className={styles.person}>
          <span className={`${styles.avatar} ${styles[employee.tone]}`}>{employee.initials}</span>
          <div>
            <div className={styles.nameLine}>
              <h3>{employee.name}</h3>
              <span className={`${styles.badge} ${styles[employee.status]}`}>
                {employee.status === 'present' ? <Icon name="check" size={12} /> : null}
                {statusLabels[employee.status]}
              </span>
            </div>
            <p>{employee.title}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" icon={<Icon name="edit" size={14} />}>
          Edit Employee
        </Button>
      </div>

      <dl className={styles.fields}>
        {fields.map((field) => (
          <div key={field.key} className={styles.field}>
            <dt>{field.label}</dt>
            <dd className={field.negative && employee[field.key] !== '—' ? styles.negative : undefined}>
              {employee[field.key]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
