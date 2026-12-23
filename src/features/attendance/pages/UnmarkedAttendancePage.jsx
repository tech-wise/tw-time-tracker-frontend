import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Loader from '../../../components/common/Loader'
import Input, { PanelSearch } from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import MultiSelect from '../../../components/common/MultiSelect'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import Select from '../../../components/common/Select'
import { useTableSort } from '../../../components/data-display/DataTable'
import ListPanel from '../../../components/data-display/ListPanel'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { MAX_PAGE_SIZE, PAGE_SIZE } from '../../../config/pagination'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { hasPermission } from '../../auth/permissions'
import { useAuth } from '../../auth/hooks/useAuth'
import { listDepartments } from '../../departments/services/departmentService'
import { listEmployees } from '../../employees/services/employeeApi'
import AttendanceDayDialog from '../components/AttendanceDayDialog'
import AttendanceTable from '../components/AttendanceTable'
import { attendanceLogDurationOptions, employeeName, formatIsoDate, todayInZone } from '../format'
import { listAttendanceStatuses, listUnmarkedAttendance } from '../services/attendanceApi'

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

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  margin: 0,
  width: '100%',
  color: tokens.redForeground,
  fontSize: 13,
})

const Pager = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

export default function UnmarkedAttendancePage() {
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
  const [searchInput, setSearchInput] = useState('')
  const search = useDebouncedValue(searchInput.trim(), 300)
  const [page, setPage] = useState(1)
  const { sortKey, sortDirection, onSortChange } = useTableSort()
  const [selected, setSelected] = useState(null)

  const isCustom = duration === 'custom'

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
    queryKey: queryKeys.employees({ departmentIds, forAttendanceFilter: true, page: 1, pageSize: MAX_PAGE_SIZE }),
    queryFn: () =>
      listEmployees({
        page: 1,
        pageSize: MAX_PAGE_SIZE,
        ...(departmentIds.length > 0 ? { departmentIds } : {}),
      }),
    enabled: canReadEmployees,
  })

  const filters = useMemo(
    () => ({
      from,
      to,
      departmentIds,
      employeeIds,
      search,
      page,
      pageSize: PAGE_SIZE,
      ...(sortKey ? { sortBy: sortKey, sortDir: sortDirection } : {}),
    }),
    [from, to, departmentIds, employeeIds, search, page, sortKey, sortDirection],
  )
  const unmarkedQuery = useQuery({
    queryKey: queryKeys.attendanceUnmarked(filters),
    queryFn: () => listUnmarkedAttendance(filters),
    enabled: Boolean(from && to),
  })

  const rows = useMemo(
    () =>
      (unmarkedQuery.data?.items ?? []).flatMap((row) =>
        row.unmarkedDates.map((date) => ({ employee: row.employee, date, attendance: null })),
      ),
    [unmarkedQuery.data],
  )
  const total = unmarkedQuery.data?.total ?? 0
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

  return (
    <Page>
      <Status>
        Previous month stays listed through the 2nd of this month (e.g. December through 2 January). After that, those days are locked and cannot be marked.
      </Status>

      <Filters>
        <Select
          id="unmarked-attendance-duration"
          label="Duration"
          value={duration}
          onChange={changeDuration}
          options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
        />

        {isCustom ? (
          <>
            <Input
              id="unmarked-attendance-from"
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
              id="unmarked-attendance-to"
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
            id="unmarked-attendance-departments"
            label="Departments"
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
            id="unmarked-attendance-employees"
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
      </Filters>

      {unmarkedQuery.isError ? <FormError>{unmarkedQuery.error?.message || 'Request failed'}</FormError> : null}

      <ListPanel
        title={
          unmarkedQuery.isSuccess
            ? `${total} ${total === 1 ? 'Unmarked Attendance' : 'Unmarked Attendances'} (${formatIsoDate(unmarkedQuery.data.from)} – ${formatIsoDate(unmarkedQuery.data.to)})`
            : 'Unmarked Attendances'
        }
        actions={
          <ToolbarActions>
            <PanelSearch
              id="unmarked-attendance-search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value)
                setPage(1)
              }}
              placeholder="Name or employee ID"
            />
            <RefreshButton onClick={() => unmarkedQuery.refetch()} fetching={unmarkedQuery.isFetching} />
          </ToolbarActions>
        }
      >
        {unmarkedQuery.isPending ? <Loader label="Loading unmarked attendances" /> : null}
        {unmarkedQuery.isSuccess ? (
          <AttendanceTable
            rows={rows}
            showDate
            onSelect={setSelected}
            emptyLabel="No Unmarked Attendances in this range."
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortChange={(key, direction) => {
              onSortChange(key, direction)
              setPage(1)
            }}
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
        title={selected ? employeeName(selected.employee) : 'Unmarked Attendance'}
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
