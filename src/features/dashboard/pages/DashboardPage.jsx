import { styled } from '@mui/material/styles'
import { useState } from 'react'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import { dashboardStats, employees } from '../../../constants/dashboard'
import AttendanceDetail from '../../attendance/components/AttendanceDetail'
import { getAttendanceDetail } from '../../attendance/services/attendanceService'
import AiFeatureCard from '../components/AiFeatureCard'
import AttendanceBoard from '../components/AttendanceBoard'

const Page = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

const Stats = styled('section')({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 14,
  '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  '@media (max-width: 640px)': { gridTemplateColumns: '1fr' },
})

export default function DashboardPage() {
  const [tab, setTab] = useState('attendance')
  const [selected, setSelected] = useState(null)
  const visibleEmployees = employees

  return (
    <Page>
      <Stats aria-label="Attendance summary">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </Stats>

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
    </Page>
  )
}
