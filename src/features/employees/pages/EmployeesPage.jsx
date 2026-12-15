import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import EmployeeDirectory from '../components/EmployeeDirectory'
import EmployeeProfile from '../components/EmployeeProfile'
import { filterEmployees, getEmployees, getEmployeeStats } from '../services/employeeService'
import styles from './EmployeesPage.module.css'

export default function EmployeesPage() {
  const { query } = useOutletContext()
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const employees = useMemo(() => getEmployees(), [])
  const stats = useMemo(() => getEmployeeStats(employees), [employees])
  const visibleEmployees = useMemo(
    () => filterEmployees(employees, { query, status: tab }),
    [employees, query, tab],
  )
  const counts = useMemo(
    () => ({
      all: employees.length,
      present: employees.filter((employee) => employee.status === 'present').length,
      absent: employees.filter((employee) => employee.status === 'absent').length,
      'day-off': employees.filter((employee) => employee.status === 'day-off').length,
    }),
    [employees],
  )

  return (
    <div className={styles.page}>
      <section className={styles.stats} aria-label="Employee summary">
        {stats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </section>

      <EmployeeDirectory
        employees={visibleEmployees}
        counts={counts}
        tab={tab}
        onTabChange={setTab}
        onSelect={setSelected}
        selectedName={selected?.name}
      />

      <Modal open={Boolean(selected)} title="Employee Detail" onClose={() => setSelected(null)}>
        {selected ? <EmployeeProfile employee={selected} /> : null}
      </Modal>
    </div>
  )
}
