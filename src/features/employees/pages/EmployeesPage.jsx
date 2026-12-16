import { styled } from '@mui/material/styles'
import { useMemo, useState } from 'react'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import EmployeeDirectory from '../components/EmployeeDirectory'
import EmployeeProfile from '../components/EmployeeProfile'
import { filterEmployees, getEmployees, getEmployeeStats } from '../services/employeeService'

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

export default function EmployeesPage() {
  const [tab, setTab] = useState('all')
  const [selected, setSelected] = useState(null)
  const employees = useMemo(() => getEmployees(), [])
  const stats = useMemo(() => getEmployeeStats(employees), [employees])
  const visibleEmployees = useMemo(
    () => filterEmployees(employees, { status: tab }),
    [employees, tab],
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
    <Page>
      <Stats aria-label="Employee summary">
        {stats.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} hint={stat.hint} tone={stat.tone} />
        ))}
      </Stats>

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
    </Page>
  )
}
