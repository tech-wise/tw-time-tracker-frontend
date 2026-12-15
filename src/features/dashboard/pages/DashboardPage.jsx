import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import AttendanceDetail from '../../attendance/components/AttendanceDetail'
import { getAttendanceDetail } from '../../attendance/services/attendanceService'
import { dashboardStats, employees } from '../../../constants/dashboard'
import AiFeatureCard from '../components/AiFeatureCard'
import AttendanceBoard from '../components/AttendanceBoard'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { query } = useOutletContext()
  const [tab, setTab] = useState('attendance')
  const [selected, setSelected] = useState(null)

  const visibleEmployees = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return employees
    return employees.filter(
      (employee) =>
        employee.name.toLowerCase().includes(term) || employee.id.includes(term),
    )
  }, [query])

  return (
    <div className={styles.page}>
      <section className={styles.stats} aria-label="Attendance summary">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </section>

      <AiFeatureCard />

      <AttendanceBoard
        tab={tab}
        onTabChange={setTab}
        employees={visibleEmployees}
        onSelect={setSelected}
        selectedName={selected?.name}
      />

      <Modal open={Boolean(selected)} title="Attendance Detail" onClose={() => setSelected(null)}>
        {selected ? <AttendanceDetail detail={getAttendanceDetail(selected)} /> : null}
      </Modal>
    </div>
  )
}
