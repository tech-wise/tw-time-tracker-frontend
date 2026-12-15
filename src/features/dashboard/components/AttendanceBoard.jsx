import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import { attendanceTabs } from '../../../constants/dashboard'
import styles from './AttendanceBoard.module.css'

const columns = [
  {
    key: 'id',
    header: (
      <span className={styles.heading}>
        <Icon name="hash" size={13} />
        Employee ID
      </span>
    ),
    width: '180px',
    render: (employee) => employee.id,
  },
  {
    key: 'name',
    header: (
      <span className={styles.heading}>
        <Icon name="user" size={13} />
        Name
      </span>
    ),
    render: (employee) => (
      <span className={styles.person}>
        <span className={`${styles.avatar} ${styles[employee.tone]}`}>{employee.initials}</span>
        {employee.name}
      </span>
    ),
  },
]

const emptyCopy = {
  absence: 'No absence rows in this static preview.',
  'day-off': 'No day-off requests in this static preview.',
}

export default function AttendanceBoard({ tab, onTabChange, employees, onSelect, selectedName }) {
  const rows = tab === 'attendance' ? employees : []
  const emptyLabel =
    tab === 'attendance' ? 'No employees match your search.' : emptyCopy[tab]

  return (
    <section className={styles.board}>
      <div className={styles.tabs} role="tablist" aria-label="Attendance views">
        {attendanceTabs.map((item) => {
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
              {item.count ? <span className={styles.count}>{item.count}</span> : null}
            </button>
          )
        })}
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(employee) => employee.name}
        onRowClick={tab === 'attendance' ? onSelect : undefined}
        selectedKey={selectedName}
        emptyLabel={emptyLabel}
      />
    </section>
  )
}
