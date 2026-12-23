import { keyframes, styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Modal from '../../../components/common/Modal'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import DataTable, { useTableSort } from '../../../components/data-display/DataTable'
import { PAGE_SIZE } from '../../../config/pagination'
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
  { id: 'absent', label: 'Unknown status', card: 'unknown' },
  { id: 'wfh', label: 'Work from home', card: 'wfh' },
  { id: 'on_leave', label: 'On leave', card: 'on_leave' },
  { id: 'late', label: 'Late arrivals', card: 'late' },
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
  gap: 8,
  padding: '12px 14px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
})

const Head = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  '& h2': { margin: 0, fontSize: 15, fontWeight: 650 },
  '& p': { margin: '2px 0 0', color: tokens.textSecondary, fontSize: 12 },
})

const Tabs = styled('div')({
  display: 'flex',
  gap: 14,
  overflow: 'auto',
  borderBottom: `1px solid ${tokens.line}`,
})

const Tab = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 34,
  padding: '0 2px',
  border: 0,
  borderBottom: '2px solid transparent',
  background: 'transparent',
  color: tokens.textMuted,
  whiteSpace: 'nowrap',
  font: 'inherit',
  fontSize: 12,
  cursor: 'pointer',
  ...(active
    ? {
        color: tokens.brandForeground,
        fontWeight: 650,
        borderBottomColor: tokens.brandForeground,
        '& span': { background: tokens.brand, color: '#fff' },
      }
    : {}),
}))

const Count = styled('span')({
  minWidth: 28,
  height: 20,
  padding: '0 7px',
  borderRadius: 999,
  background: tokens.surfaceMuted,
  color: tokens.textMuted,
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

const FormError = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 13,
})

const Pager = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
  marginTop: 12,
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

const TableBody = styled('div', {
  shouldForwardProp: (prop) => prop !== 'dimmed',
})(({ dimmed }) => ({
  transition: 'opacity 160ms ease',
  opacity: dimmed ? 0.55 : 1,
  pointerEvents: dimmed ? 'none' : 'auto',
}))

const shimmer = keyframes({
  '0%': { backgroundPosition: '100% 0' },
  '100%': { backgroundPosition: '-100% 0' },
})

const SkeletonTable = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  paddingTop: 8,
})

const SkeletonRow = styled('div')({
  height: 44,
  borderRadius: 10,
  background: `linear-gradient(90deg, ${tokens.line} 0%, ${tokens.surfaceMuted} 45%, ${tokens.line} 100%)`,
  backgroundSize: '200% 100%',
  animation: `${shimmer} 1.2s ease-in-out infinite`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
})

export default function AttendanceBoard() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const today = todayInZone()
  const [tab, setTab] = useState('present')
  const [page, setPage] = useState(1)
  const { sortKey, sortDirection, onSortChange } = useTableSort()
  const [selected, setSelected] = useState(null)
  const active = TABS.find((item) => item.id === tab) ?? TABS[0]

  const summaryQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardSummary({ period: 'today' }),
    queryFn: () => getDashboardSummary({ period: 'today' }),
  })

  const employeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardEmployees({
      period: 'today',
      card: active.card,
      page,
      pageSize: PAGE_SIZE,
      ...(sortKey ? { sortBy: sortKey, sortDir: sortDirection } : {}),
    }),
    queryFn: () =>
      getDashboardCardEmployees({
        period: 'today',
        card: active.card,
        page,
        pageSize: PAGE_SIZE,
        ...(sortKey ? { sortBy: sortKey, sortDir: sortDirection } : {}),
      }),
    placeholderData: (previousData, previousQuery) => {
      const previous = previousQuery?.queryKey?.[3]
      return previousData &&
        previous?.card === active.card &&
        previous?.period === 'today' &&
        previous?.sortBy === (sortKey || undefined) &&
        previous?.sortDir === (sortKey ? sortDirection : undefined)
        ? previousData
        : undefined
    },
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
        sortValue: (row) => employeeName(row),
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
        sortValue: (row) => row.departmentName || '',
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
  const total = employeesQuery.data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const showTableLoader = employeesQuery.isPending
  const tableRefreshing = employeesQuery.isFetching && Boolean(employeesQuery.data)

  return (
    <Board aria-label="Today's attendance" aria-busy={showTableLoader || tableRefreshing || undefined}>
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
              onClick={() => {
                if (item.id === tab) return
                setSelected(null)
                setPage(1)
                onSortChange('', '')
                setTab(item.id)
              }}
            >
              {item.label}
              <Count>{summaryQuery.data ? counts[item.id] : '—'}</Count>
            </Tab>
          )
        })}
      </Tabs>

      {employeesQuery.isError ? (
        <FormError>{employeesQuery.error.message || 'Could not load employees'}</FormError>
      ) : null}

      {showTableLoader ? (
        <SkeletonTable
          aria-busy="true"
          aria-label={
            active.id === 'late'
              ? 'Loading late arrivals'
              : `Loading ${active.label.toLowerCase()} employees`
          }
        >
          {Array.from({ length: 5 }, (_, index) => (
            <SkeletonRow key={index} />
          ))}
        </SkeletonTable>
      ) : null}

      {!showTableLoader && employeesQuery.data ? (
        <TableBody dimmed={tableRefreshing} aria-busy={tableRefreshing || undefined}>
          <DataTable
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.id}
            onRowClick={setSelected}
            selectedKey={selected?.id}
            emptyLabel={
              active.id === 'late'
                ? 'No late arrivals today.'
                : `No ${active.label.toLowerCase()} employees today.`
            }
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortChange={(key, direction) => {
              onSortChange(key, direction)
              setPage(1)
            }}
          />
          {total > PAGE_SIZE ? (
            <Pager>
              <Button type="button" size="sm" variant="secondary" onClick={() => setPage((current) => current - 1)} disabled={page <= 1}>
                Previous
              </Button>
              <span>
                Page {page} of {pageCount}
              </span>
              <Button type="button" size="sm" variant="secondary" onClick={() => setPage((current) => current + 1)} disabled={page >= pageCount}>
                Next
              </Button>
            </Pager>
          ) : null}
        </TableBody>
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
            showExceptions={false}
            showLoader={false}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </Modal>
    </Board>
  )
}
