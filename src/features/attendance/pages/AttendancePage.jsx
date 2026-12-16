import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { hasPermission } from '../../auth/permissions'
import { useAuth } from '../../auth/hooks/useAuth'
import { listDepartments } from '../../departments/services/departmentService'
import { listEmployees } from '../../employees/services/employeeApi'
import AttendanceDayDialog from '../components/AttendanceDayDialog'
import AttendanceTable from '../components/AttendanceTable'
import { employeeName, formatIsoDate, monthStart } from '../format'
import { listAttendanceStatuses, listDailyAttendance, listUnmarkedAttendance } from '../services/attendanceApi'

const PAGE_SIZE = 20

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Tabs = styled('div')({
  display: 'flex',
  gap: 8,
})

const Tab = styled('button')(({ active }) => ({
  border: `1px solid ${active ? tokens.brand : tokens.border}`,
  background: active ? tokens.brandSoft : '#fff',
  color: active ? tokens.brand : tokens.textSecondary,
  borderRadius: 999,
  padding: '8px 14px',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
}))

const Filters = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
  alignItems: 'flex-end',
  '& > *': { flex: '1 1 200px', minWidth: 180 },
})

const MultiField = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  '& label': { fontSize: 13, fontWeight: 600, color: '#374151' },
  '& select': {
    width: '100%',
    border: '1px solid #e5e7eb',
    background: '#fff',
    borderRadius: 12,
    minHeight: 88,
    padding: 8,
    font: 'inherit',
  },
  '& span': { color: tokens.textMuted, fontSize: 11 },
})

const Toolbar = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 13 },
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

const Pager = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

const UnmarkedList = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

const UnmarkedRow = styled('li')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: '12px 14px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: '#fff',
  '& strong': { fontSize: 14, color: tokens.text },
  '& span': { color: tokens.textSecondary, fontSize: 12 },
  '& div': { display: 'flex', flexWrap: 'wrap', gap: 8 },
})

const DateChip = styled('button')({
  border: `1px solid ${tokens.border}`,
  background: tokens.brandSoft,
  color: tokens.brand,
  borderRadius: 999,
  padding: '4px 10px',
  font: 'inherit',
  fontSize: 12,
  cursor: 'pointer',
})

function selectedValues(event) {
  return Array.from(event.target.selectedOptions).map((option) => option.value)
}

export default function AttendancePage() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const canFilterDepartments = hasPermission(user, 'departments.read')
  const canReadEmployees = hasPermission(user, 'employees.read')
  const [tab, setTab] = useState('day')
  const [date, setDate] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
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
    queryKey: queryKeys.employees({ departmentIds, page: 1, pageSize: 100 }),
    queryFn: () => listEmployees({ page: 1, pageSize: 100, departmentIds }),
    enabled: canReadEmployees && departmentIds.length > 0,
  })

  const dayFilters = useMemo(
    () => ({ date, departmentIds, employeeIds, statuses, search, page, pageSize: PAGE_SIZE }),
    [date, departmentIds, employeeIds, statuses, search, page],
  )
  const unmarkedFilters = useMemo(
    () => ({ from, to, departmentIds, employeeIds, page, pageSize: PAGE_SIZE }),
    [from, to, departmentIds, employeeIds, page],
  )

  const dailyQuery = useQuery({
    queryKey: queryKeys.attendanceDay(dayFilters),
    queryFn: () => listDailyAttendance(dayFilters),
    enabled: tab === 'day',
  })
  const unmarkedQuery = useQuery({
    queryKey: queryKeys.attendanceUnmarked(unmarkedFilters),
    queryFn: () => listUnmarkedAttendance(unmarkedFilters),
    enabled: tab === 'unmarked' && canManage,
  })

  const boardDate = date || dailyQuery.data?.date || ''
  const unmarkedFrom = from || unmarkedQuery.data?.from || ''
  const unmarkedTo = to || unmarkedQuery.data?.to || ''
  const rows = dailyQuery.data?.items ?? []
  const unmarkedRows = unmarkedQuery.data?.items ?? []
  const total = tab === 'day' ? dailyQuery.data?.total ?? 0 : unmarkedQuery.data?.total ?? 0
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

  function openUnmarkedDay(employee, unmarkedDate) {
    setSelected({ employee, date: unmarkedDate })
  }

  return (
    <Page>
      <Tabs>
        <Tab type="button" active={tab === 'day'} onClick={() => { setTab('day'); resetPage() }}>
          Day board
        </Tab>
        {canManage ? (
          <Tab type="button" active={tab === 'unmarked'} onClick={() => { setTab('unmarked'); resetPage() }}>
            Unmarked
          </Tab>
        ) : null}
      </Tabs>

      <Filters>
        {tab === 'day' ? (
          <>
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
          </>
        ) : (
          <>
            <Input
              id="attendance-from"
              name="from"
              label="From"
              type="date"
              value={from || unmarkedFrom || monthStart(unmarkedTo)}
              onChange={(event) => {
                setFrom(event.target.value)
                resetPage()
              }}
            />
            <Input
              id="attendance-to"
              name="to"
              label="To"
              type="date"
              value={to || unmarkedTo}
              onChange={(event) => {
                setTo(event.target.value)
                resetPage()
              }}
            />
          </>
        )}

        {canFilterDepartments ? (
          <MultiField>
            <label htmlFor="attendance-departments">Departments</label>
            <select
              id="attendance-departments"
              multiple
              value={departmentIds}
              onChange={(event) => changeDepartments(selectedValues(event))}
            >
              {(departmentsQuery.data ?? []).map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            <span>Hold Ctrl/Cmd to select multiple</span>
          </MultiField>
        ) : null}

        {canReadEmployees ? (
          <MultiField>
            <label htmlFor="attendance-employees">Employees</label>
            <select
              id="attendance-employees"
              multiple
              value={employeeIds}
              disabled={departmentIds.length === 0}
              onChange={(event) => {
                setEmployeeIds(selectedValues(event))
                resetPage()
              }}
            >
              {employeeOptions.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.employeeId} · {employeeName(employee)}
                </option>
              ))}
            </select>
            <span>{departmentIds.length === 0 ? 'Select departments first' : 'Hold Ctrl/Cmd to select multiple'}</span>
          </MultiField>
        ) : null}

        {tab === 'day' ? (
          <MultiField>
            <label htmlFor="attendance-statuses">Statuses</label>
            <select
              id="attendance-statuses"
              multiple
              value={statuses}
              onChange={(event) => {
                setStatuses(selectedValues(event))
                resetPage()
              }}
            >
              {(statusesQuery.data ?? []).map((item) => (
                <option key={item.status} value={item.status}>
                  {item.label}
                </option>
              ))}
            </select>
            <span>Only marked rows when set</span>
          </MultiField>
        ) : null}
      </Filters>

      <Toolbar>
        <p>
          {tab === 'day'
            ? dailyQuery.isSuccess
              ? `${total} ${total === 1 ? 'employee' : 'employees'} on ${formatIsoDate(dailyQuery.data.date)}`
              : 'Attendance'
            : unmarkedQuery.isSuccess
              ? `${total} with unmarked weekdays (${formatIsoDate(unmarkedQuery.data.from)} – ${formatIsoDate(unmarkedQuery.data.to)})`
              : 'Unmarked weekdays'}
        </p>
      </Toolbar>

      {statusesQuery.isError ? <FormError>{statusesQuery.error.message || 'Could not load statuses'}</FormError> : null}

      {tab === 'day' ? (
        <>
          {dailyQuery.isPending ? <Status>Loading attendance.</Status> : null}
          {dailyQuery.isError ? <FormError>{dailyQuery.error.message || 'Could not load attendance'}</FormError> : null}
          {dailyQuery.isSuccess ? <AttendanceTable rows={rows} onSelect={setSelected} /> : null}
        </>
      ) : (
        <>
          {unmarkedQuery.isPending ? <Status>Loading unmarked days.</Status> : null}
          {unmarkedQuery.isError ? <FormError>{unmarkedQuery.error.message || 'Could not load unmarked days'}</FormError> : null}
          {unmarkedQuery.isSuccess && unmarkedRows.length === 0 ? <Status>No unmarked weekdays in this range.</Status> : null}
          {unmarkedQuery.isSuccess && unmarkedRows.length > 0 ? (
            <UnmarkedList>
              {unmarkedRows.map((row) => (
                <UnmarkedRow key={row.employee.id}>
                  <strong>{employeeName(row.employee)}</strong>
                  <span>
                    {row.employee.employeeId}
                    {row.employee.department?.name ? ` · ${row.employee.department.name}` : ''}
                  </span>
                  <div>
                    {row.unmarkedDates.map((unmarkedDate) => (
                      <DateChip key={unmarkedDate} type="button" onClick={() => openUnmarkedDay(row.employee, unmarkedDate)}>
                        {formatIsoDate(unmarkedDate)}
                      </DateChip>
                    ))}
                  </div>
                </UnmarkedRow>
              ))}
            </UnmarkedList>
          ) : null}
        </>
      )}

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
