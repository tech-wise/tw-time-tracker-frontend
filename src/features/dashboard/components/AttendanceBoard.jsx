import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Modal from '../../../components/common/Modal'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import DataTable from '../../../components/data-display/DataTable'
import { queryKeys } from '../../../services/api/queryKeys'
import { avatarTones, tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import AttendanceDayDialog from '../../attendance/components/AttendanceDayDialog'
import { employeeName, todayInZone } from '../../attendance/format'
import {
  getDashboardCardEmployees,
  getDashboardSummary,
  listAttendanceStatuses,
} from '../../attendance/services/attendanceApi'

const TABS = [
  { id: 'present', label: 'Present', card: 'present' },
  { id: 'absent', label: 'Absent', card: 'unknown' },
  { id: 'wfh', label: 'Work from home', card: 'wfh' },
  { id: 'on_leave', label: 'On leave', card: 'on_leave' },
  { id: 'late', label: 'Late', card: 'late' },
]

const TONE_KEYS = Object.keys(avatarTones)

function initials(employee) {
  const first = employee.firstName?.[0] ?? ''
  const last = employee.lastName?.[0] ?? ''
  return `${first}${last}`.toUpperCase() || '?'
}

function toneFor(id) {
  let hash = 0
  for (let index = 0; index < id.length; index += 1) hash = (hash + id.charCodeAt(index) * (index + 1)) % TONE_KEYS.length
  return TONE_KEYS[hash] ?? 'blue'
}

const Board = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  padding: '16px 18px 18px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  boxShadow: tokens.shadowSm,
})

const Head = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  '& h2': { margin: 0, fontSize: 16, fontWeight: 650 },
  '& p': { margin: '4px 0 0', color: tokens.textSecondary, fontSize: 13 },
})

const Tabs = styled('div')({
  display: 'flex',
  gap: 22,
  overflow: 'auto',
  borderBottom: `1px solid ${tokens.line}`,
})

const Tab = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  height: 42,
  padding: '0 2px',
  border: 0,
  borderBottom: '2px solid transparent',
  background: 'transparent',
  color: tokens.textMuted,
  whiteSpace: 'nowrap',
  font: 'inherit',
  fontSize: 13,
  cursor: 'pointer',
  ...(active
    ? {
        color: tokens.brand,
        fontWeight: 650,
        borderBottomColor: tokens.brand,
        '& span': { background: tokens.brand, color: '#fff' },
      }
    : {}),
}))

const Count = styled('span')({
  minWidth: 28,
  height: 20,
  padding: '0 7px',
  borderRadius: 999,
  background: '#eceff3',
  color: '#6b7280',
  fontSize: 11,
  fontWeight: 650,
  display: 'grid',
  placeItems: 'center',
})

const Person = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
})

const Avatar = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  borderRadius: '50%',
  fontSize: 10,
  fontWeight: 700,
  ...(avatarTones[tone] || {}),
}))

const Name = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

const Muted = styled('span')({
  color: tokens.textSecondary,
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.red,
  fontSize: 13,
})

export default function AttendanceBoard() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const today = todayInZone()
  const [tab, setTab] = useState('present')
  const [selected, setSelected] = useState(null)
  const active = TABS.find((item) => item.id === tab) ?? TABS[0]

  const summaryQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardSummary({ period: 'today' }),
    queryFn: () => getDashboardSummary({ period: 'today' }),
  })

  const employeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardEmployees({ period: 'today', card: active.card }),
    queryFn: () => getDashboardCardEmployees({ period: 'today', card: active.card }),
  })

  const statusesQuery = useQuery({
    queryKey: queryKeys.attendanceStatuses,
    queryFn: listAttendanceStatuses,
  })

  const counts = useMemo(() => {
    const map = new Map((summaryQuery.data?.cards ?? []).map((card) => [card.key, card.count]))
    return Object.fromEntries(TABS.map((item) => [item.id, map.get(item.card) ?? 0]))
  }, [summaryQuery.data])

  const columns = useMemo(
    () => [
      {
        key: 'employeeId',
        header: 'Employee ID',
        width: '140px',
        render: (row) => row.employeeId,
      },
      {
        key: 'name',
        header: 'Name',
        render: (row) => (
          <Person>
            <Avatar tone={toneFor(row.id)}>{initials(row)}</Avatar>
            <span>
              <Name>{employeeName(row)}</Name>
            </span>
          </Person>
        ),
      },
      {
        key: 'designation',
        header: 'Designation',
        render: (row) => row.designation || '—',
      },
      {
        key: 'department',
        header: 'Department',
        render: (row) => row.departmentName || '—',
      },
      {
        key: 'detail',
        header: 'Status',
        render: (row) => row.detail || <Muted>—</Muted>,
      },
    ],
    [],
  )

  const rows = employeesQuery.data?.items ?? []

  return (
    <Board aria-label="Today's attendance">
      <Head>
        <div>
          <h2>Today's attendance</h2>
          <p>Employees by status for today.</p>
        </div>
        <ToolbarActions>
          <RefreshButton
            onClick={() => {
              summaryQuery.refetch()
              employeesQuery.refetch()
            }}
            fetching={summaryQuery.isFetching || employeesQuery.isFetching}
          />
        </ToolbarActions>
      </Head>

      <Tabs role="tablist" aria-label="Attendance status">
        {TABS.map((item) => {
          const selectedTab = tab === item.id
          return (
            <Tab
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selectedTab}
              active={selectedTab}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              <Count>{summaryQuery.isSuccess ? counts[item.id] : '—'}</Count>
            </Tab>
          )
        })}
      </Tabs>

      {employeesQuery.isPending ? <Status>Loading employees.</Status> : null}
      {employeesQuery.isError ? (
        <FormError>{employeesQuery.error.message || 'Could not load employees'}</FormError>
      ) : null}
      {employeesQuery.isSuccess ? (
        <DataTable
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.id}
          onRowClick={setSelected}
          selectedKey={selected?.id}
          emptyLabel={`No ${active.label.toLowerCase()} employees today.`}
        />
      ) : null}

      <Modal
        open={Boolean(selected)}
        title={selected ? employeeName(selected) : 'Attendance'}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <AttendanceDayDialog
            employee={{
              id: selected.id,
              employeeId: selected.employeeId,
              firstName: selected.firstName,
              lastName: selected.lastName,
              designation: selected.designation,
              department: selected.departmentName ? { name: selected.departmentName } : null,
            }}
            date={today}
            statuses={statusesQuery.data ?? []}
            canManage={canManage}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </Modal>
    </Board>
  )
}
