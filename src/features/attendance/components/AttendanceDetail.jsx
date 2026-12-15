import Button from '../../../components/common/Button'
import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import styles from './AttendanceDetail.module.css'

const hourRows = [
  { label: 'Hours per week', key: 'hoursPerWeek' },
  { label: 'Your hours worked this week', key: 'hoursWorked' },
  { label: 'Overtime this week', key: 'overtime' },
  { label: 'Negative hours this week', key: 'negativeHours', negative: true },
]

function ClockedHours({ day }) {
  if (day.weekend) {
    return <span className={`${styles.pill} ${styles.weekend}`}>Weekend</span>
  }

  return (
    <span className={styles.clocks}>
      <span className={`${styles.pill} ${styles.in}`}>
        <Icon name="arrow-in" size={12} />
        {day.clockIn}
      </span>
      <span className={`${styles.pill} ${styles.out}`}>
        <Icon name="arrow-out" size={12} />
        {day.clockOut}
      </span>
    </span>
  )
}

const dayColumns = [
  { key: 'date', header: 'Date', width: '22%' },
  {
    key: 'clocked',
    header: 'Clocked hours',
    render: (day) => <ClockedHours day={day} />,
  },
  { key: 'negative', header: 'Negative hours', render: () => '---' },
  { key: 'overtime', header: 'Overtime', render: () => '---' },
  { key: 'total', header: 'Total hours worked', render: () => '---' },
]

export default function AttendanceDetail({ detail }) {
  const { employee } = detail

  return (
    <div className={styles.detail}>
      <div className={styles.personRow}>
        <div className={styles.person}>
          <span className={`${styles.avatar} ${styles[employee.tone]}`}>{employee.initials}</span>
          <div>
            <div className={styles.nameLine}>
              <h3>{employee.name}</h3>
              <span className={styles.status}>
                <Icon name="check" size={12} />
                {detail.status}
              </span>
            </div>
            <p>{employee.role}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" icon={<Icon name="edit" size={14} />}>
          Edit Employee
        </Button>
      </div>

      <dl className={styles.hours}>
        {hourRows.map((row) => (
          <div key={row.key} className={styles.hour}>
            <dt>{row.label}</dt>
            <dd className={row.negative ? styles.negative : undefined}>{detail[row.key]}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.weekBar}>
        <h3>{detail.weekLabel}</h3>
        <div className={styles.range}>
          <button type="button" aria-label="Previous week">
            <Icon name="chevron-left" size={16} />
          </button>
          <span>{detail.rangeLabel}</span>
          <button type="button" aria-label="Next week">
            <Icon name="chevron-right" size={16} />
          </button>
          <button type="button" aria-label="Filter week">
            <Icon name="filter" size={16} />
          </button>
          <button type="button" aria-label="Download week">
            <Icon name="download" size={16} />
          </button>
        </div>
      </div>

      <DataTable columns={dayColumns} rows={detail.days} getRowKey={(day) => day.id} dense />

      <section className={styles.activity}>
        <h3>Today&apos;s Activity</h3>
        <ol>
          {detail.activities.map((activity) => (
            <li key={activity.id}>
              <span className={`${styles.activityIcon} ${styles[activity.tone]}`}>
                <Icon name={activity.icon} size={14} />
              </span>
              <span>
                <span className={styles.activityText}>{activity.text}</span>
                <span className={styles.activityTime}>{activity.time}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
