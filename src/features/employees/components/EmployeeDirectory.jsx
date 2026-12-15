import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import { statusLabels } from '../services/employeeService'
import styles from './EmployeeDirectory.module.css'

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'present', label: 'Present' },
  { id: 'absent', label: 'Absent' },
  { id: 'day-off', label: 'Day off' },
]

const columns = [
  {
    key: 'id',
    header: (
      <span className={styles.heading}>
        <Icon name="hash" size={13} />
        Employee ID
      </span>
    ),
    width: '140px',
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
        <span>
          <span className={styles.name}>{employee.name}</span>
          <span className={styles.title}>{employee.title}</span>
        </span>
      </span>
    ),
  },
  { key: 'department', header: 'Department', render: (employee) => employee.department },
  { key: 'email', header: 'Email', render: (employee) => employee.email },
  {
    key: 'status',
    header: 'Status',
    render: (employee) => (
      <span className={`${styles.status} ${styles[employee.status]}`}>{statusLabels[employee.status]}</span>
    ),
  },
  { key: 'hours', header: 'Hours this week', render: (employee) => employee.hoursWorked },
]

export default function EmployeeDirectory({
  employees,
  counts,
  tab,
  onTabChange,
  onSelect,
  selectedName,
}) {
  return (
    <section className={styles.board}>
      <div className={styles.tabs} role="tablist" aria-label="Employee status">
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

      <DataTable
        columns={columns}
        rows={employees}
        getRowKey={(employee) => employee.name}
        onRowClick={onSelect}
        selectedKey={selectedName}
        emptyLabel="No employees match this view."
        minWidth="1080px"
      />
    </section>
  )
}
