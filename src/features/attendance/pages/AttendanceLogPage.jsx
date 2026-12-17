import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import MultiSelect from '../../../components/common/MultiSelect'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import Select from '../../../components/common/Select'
import DataTable from '../../../components/data-display/DataTable'
import ListPanel from '../../../components/data-display/ListPanel'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { hasPermission } from '../../auth/permissions'
import { useAuth } from '../../auth/hooks/useAuth'
import { listDepartments } from '../../departments/services/departmentService'
import EmployeeName from '../../employees/components/EmployeeName'
import { listEmployees } from '../../employees/services/employeeApi'
import AttendanceDayDialog from '../components/AttendanceDayDialog'
import {
  attendanceLogDurationOptions,
  employeeName,
  formatClock,
  formatIsoDate,
  sourceLabel,
  statusTone,
  todayInZone,
} from '../format'
import { listAttendanceLog, listAttendanceStatuses } from '../services/attendanceApi'

const PAGE_SIZE = 20

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Filters = styled('div')({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: tokens.fieldGap,
  alignItems: 'flex-start',
  overflow: 'visible',
  '& > *': { flex: '1 1 0', minWidth: 0 },
  '@media (max-width: 900px)': {
    flexWrap: 'wrap',
    '& > *': { flex: '1 1 calc(50% - 12px)', minWidth: 140 },
  },
  '@media (max-width: 560px)': {
    '& > *': { flex: '1 1 100%', minWidth: 0 },
  },
})

const PanelSearch = styled(Input)({
  width: 280,
  maxWidth: '42vw',
  gap: 0,
  '& > div:first-of-type': { display: 'none' },
  '& > div:nth-of-type(2)': {
    height: 34,
    minHeight: 34,
    borderRadius: 10,
  },
  '& .MuiInputBase-input': {
    height: 32,
    lineHeight: '32px',
    fontSize: 13,
  },
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  margin: 0,
  width: '100%',
  color: tokens.red,
  fontSize: 13,
})

const Pager = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

const Muted = styled('span')({
  color: tokens.textSecondary,
})

const Pill = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  height: 24,
  padding: '0 8px',
  borderRadius: 999,
  background: tone.background,
  color: tone.color,
  fontSize: 12,
  fontWeight: 650,
  whiteSpace: 'nowrap',
}))

export default function AttendanceLogPage() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const canFilterDepartments = hasPermission(user, 'departments.read')
  const canReadEmployees = hasPermission(user, 'employees.read')
  const durationOptions = useMemo(() => attendanceLogDurationOptions(todayInZone()), [])
  const defaultDuration = durationOptions.find((option) => option.value === 'today') ?? durationOptions[0]

  const [duration, setDuration] = useState(defaultDuration.value)
  const [from, setFrom] = useState(defaultDuration.from)
  const [to, setTo] = useState(defaultDuration.to)
  const [departmentIds, setDepartmentIds] = useState([])
  const [employeeIds, setEmployeeIds] = useState([])
  const [statuses, setStatuses] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const isCustom = duration === 'custom'

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const filters = useMemo(
    () => ({
      from,
      to,
      departmentIds,
      employeeIds,
      statuses,
      search,
      page,
      pageSize: PAGE_SIZE,
    }),
    [from, to, departmentIds, employeeIds, statuses, search, page],
  )

  const statusesQuery = useQuery({
    queryKey: queryKeys.attendanceStatuses,
    queryFn: listAttendanceStatuses,
  })
  const departmentsQuery = useQuery({
    queryKey: queryKeys.departments,
    queryFn: listDepartments,
    enabled: canFilterDepartments,
  })
  const employeesQuery = useQuery({
    queryKey: queryKeys.employees({ departmentIds, forAttendanceFilter: true, page: 1, pageSize: 100 }),
    queryFn: () =>
      listEmployees({
        page: 1,
        pageSize: 100,
        ...(departmentIds.length > 0 ? { departmentIds } : {}),
      }),
    enabled: canReadEmployees,
  })
  const logQuery = useQuery({
    queryKey: queryKeys.attendanceLog(filters),
    queryFn: () => listAttendanceLog(filters),
    enabled: Boolean(from && to),
  })

  const rows = logQuery.data?.items ?? []
  const total = logQuery.data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const employeeOptions = employeesQuery.data?.items ?? []

  function resetPage() {
    setPage(1)
  }

  function changeDepartments(next) {
    setDepartmentIds(next)
    setEmployeeIds([])
    resetPage()
  }

  function changeDuration(next) {
    setDuration(next)
    const preset = durationOptions.find((option) => option.value === next)
    if (!preset || next === 'custom') {
      resetPage()
      return
    }
    setFrom(preset.from)
    setTo(preset.to)
    resetPage()
  }

  const columns = [
    {
      key: 'date',
      header: 'Date',
      width: '120px',
      render: (row) => formatIsoDate(row.attendance?.date),
    },
    {
      key: 'employeeId',
      header: 'Employee ID',
      width: '140px',
      render: (row) => row.employee.employeeId,
    },
    {
      key: 'name',
      header: 'Name',
      render: (row) => <EmployeeName employee={row.employee} />,
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.employee.department?.name ?? <Muted>—</Muted>,
    },
    {
      key: 'designation',
      header: 'Designation',
      render: (row) => row.employee.designation || <Muted>—</Muted>,
    },
    {
      key: 'status',
      header: 'Status',
      width: '200px',
      render: (row) =>
        row.attendance ? (
          <Pill tone={statusTone(row.attendance.status)}>{row.attendance.label}</Pill>
        ) : (
          <Muted>—</Muted>
        ),
    },
    {
      key: 'checkIn',
      header: 'Check in',
      width: '100px',
      render: (row) => formatClock(row.attendance?.checkInAt),
    },
    {
      key: 'checkOut',
      header: 'Check out',
      width: '110px',
      render: (row) => formatClock(row.attendance?.checkOutAt),
    },
    {
      key: 'source',
      header: 'Source',
      width: '100px',
      render: (row) => sourceLabel(row.attendance?.source) || <Muted>—</Muted>,
    },
  ]

  return (
    <Page>
      <Filters>
        <Select
          id="attendance-log-duration"
          label="Duration"
          value={duration}
          onChange={changeDuration}
          options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
        />

        {isCustom ? (
          <>
            <Input
              id="attendance-log-from"
              name="from"
              label="From"
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value)
                resetPage()
              }}
            />
            <Input
              id="attendance-log-to"
              name="to"
              label="To"
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value)
                resetPage()
              }}
            />
          </>
        ) : null}

        {canFilterDepartments ? (
          <MultiSelect
            id="attendance-log-departments"
            label="Department"
            values={departmentIds}
            onChange={changeDepartments}
            emptyLabel="All departments"
            options={(departmentsQuery.data ?? []).map((department) => ({
              value: department.id,
              label: department.name,
            }))}
          />
        ) : null}

        {canReadEmployees ? (
          <MultiSelect
            id="attendance-log-employees"
            label="Employees"
            values={employeeIds}
            onChange={(next) => {
              setEmployeeIds(next)
              resetPage()
            }}
            emptyLabel="All employees"
            searchable
            searchPlaceholder="Search employees"
            hint={departmentIds.length > 0 ? 'Filtered by selected departments' : undefined}
            options={employeeOptions.map((employee) => ({
              value: employee.id,
              label: `${employee.employeeId} · ${employeeName(employee)}`,
            }))}
          />
        ) : null}

        <MultiSelect
          id="attendance-log-statuses"
          label="Statuses"
          values={statuses}
          onChange={(next) => {
            setStatuses(next)
            resetPage()
          }}
          emptyLabel="All statuses"
          options={(statusesQuery.data ?? []).map((item) => ({
            value: item.status,
            label: item.label,
          }))}
        />
      </Filters>

      {statusesQuery.isError || logQuery.isError ? (
        <FormError>{statusesQuery.error?.message || logQuery.error?.message || 'Request failed'}</FormError>
      ) : null}

      <ListPanel
        title={
          logQuery.isSuccess
            ? `${total} ${total === 1 ? 'Marked Attendance' : 'Marked Attendances'} (${formatIsoDate(logQuery.data.from)} – ${formatIsoDate(logQuery.data.to)})`
            : 'Marked Attendance logs'
        }
        actions={
          <ToolbarActions>
            <PanelSearch
              id="attendance-log-search"
              name="search"
              compact
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, email, or employee ID"
              maxLength={100}
              autoComplete="off"
              icon={<Icon name="search" size={15} />}
            />
            <RefreshButton onClick={() => logQuery.refetch()} fetching={logQuery.isFetching} />
          </ToolbarActions>
        }
      >
        {logQuery.isPending ? <Status>Loading marked attendance logs.</Status> : null}
        {logQuery.isSuccess ? (
          <DataTable
            columns={columns}
            rows={rows}
            getRowKey={(row) => `${row.employee.id}-${row.attendance?.date ?? ''}`}
            onRowClick={(row) => setSelected({ employee: row.employee, date: row.attendance.date })}
            emptyLabel="No attendance records match these filters."
            minWidth="1040px"
          />
        ) : null}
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
      </ListPanel>

      <Modal
        open={Boolean(selected)}
        title={selected ? employeeName(selected.employee) : 'Attendance'}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <AttendanceDayDialog
            employee={selected.employee}
            date={selected.date}
            statuses={statusesQuery.data ?? []}
            canManage={canManage}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </Modal>
    </Page>
  )
}
