import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import MultiSelect from '../../../components/common/MultiSelect'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { hasPermission } from '../../auth/permissions'
import { useAuth } from '../../auth/hooks/useAuth'
import { listDepartments } from '../../departments/services/departmentService'
import { listEmployees } from '../../employees/services/employeeApi'
import AttendanceDayDialog from '../components/AttendanceDayDialog'
import AttendanceTable from '../components/AttendanceTable'
import { employeeName, formatIsoDate } from '../format'
import { listAttendanceStatuses, listDailyAttendance } from '../services/attendanceApi'

const PAGE_SIZE = 20

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Filters = styled('div')({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: 12,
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

const Toolbar = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  width: '100%',
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 13 },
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

export default function AttendancePage() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const canFilterDepartments = hasPermission(user, 'departments.read')
  const canReadEmployees = hasPermission(user, 'employees.read')
  const [date, setDate] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [departmentIds, setDepartmentIds] = useState([])
  const [employeeIds, setEmployeeIds] = useState([])
  const [statuses, setStatuses] = useState([])
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchInput])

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

  const dayFilters = useMemo(
    () => ({ date, departmentIds, employeeIds, statuses, search, page, pageSize: PAGE_SIZE }),
    [date, departmentIds, employeeIds, statuses, search, page],
  )
  const dailyQuery = useQuery({
    queryKey: queryKeys.attendanceDay(dayFilters),
    queryFn: () => listDailyAttendance(dayFilters),
  })

  const boardDate = date || dailyQuery.data?.date || ''
  const rows = dailyQuery.data?.items ?? []
  const total = dailyQuery.data?.total ?? 0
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

  return (
    <Page>
      <Filters>
        <Input
          id="attendance-date"
          name="date"
          label="Date"
          type="date"
          value={boardDate}
          onChange={(event) => {
            setDate(event.target.value)
            resetPage()
          }}
        />
        <Input
          id="attendance-search"
          name="search"
          label="Search"
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value)
            resetPage()
          }}
          placeholder="Name, email, or employee ID"
          maxLength={100}
          autoComplete="off"
        />

        {canFilterDepartments ? (
          <MultiSelect
            id="attendance-departments"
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
            id="attendance-employees"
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
          id="attendance-statuses"
          label="Statuses"
          values={statuses}
          onChange={(next) => {
            setStatuses(next)
            resetPage()
          }}
          emptyLabel="All statuses"
          hint="Only marked rows when statuses are selected"
          options={(statusesQuery.data ?? []).map((item) => ({
            value: item.status,
            label: item.label,
          }))}
        />
      </Filters>

      {statusesQuery.isError || dailyQuery.isError ? (
        <FormError>{statusesQuery.error?.message || dailyQuery.error?.message || 'Request failed'}</FormError>
      ) : null}

      <Toolbar>
        <p>
          {dailyQuery.isSuccess
            ? `${total} ${total === 1 ? 'employee' : 'employees'} on ${formatIsoDate(dailyQuery.data.date)}`
            : 'Attendance'}
        </p>
        <ToolbarActions>
          <RefreshButton onClick={() => dailyQuery.refetch()} fetching={dailyQuery.isFetching} />
        </ToolbarActions>
      </Toolbar>

      {dailyQuery.isPending ? <Status>Loading attendance.</Status> : null}
      {dailyQuery.isSuccess ? <AttendanceTable rows={rows} onSelect={setSelected} /> : null}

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

      <Modal
        open={Boolean(selected)}
        title={selected ? employeeName(selected.employee) : 'Attendance'}
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <AttendanceDayDialog
            employee={selected.employee}
            date={selected.date ?? boardDate}
            statuses={statusesQuery.data ?? []}
            canManage={canManage}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </Modal>
    </Page>
  )
}
