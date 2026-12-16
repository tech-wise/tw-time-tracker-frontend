import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import Select from '../../../components/common/Select'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { hasPermission } from '../../auth/permissions'
import { useAuth } from '../../auth/hooks/useAuth'
import { listDepartments } from '../../departments/services/departmentService'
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
  flexWrap: 'wrap',
  gap: 12,
  alignItems: 'flex-end',
  '& > *': { flex: '1 1 200px', minWidth: 180 },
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

export default function AttendancePage() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const canFilterDepartments = hasPermission(user, 'departments.read')
  const [date, setDate] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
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
  const dailyQuery = useQuery({
    queryKey: queryKeys.attendanceDay({ date, departmentId, search, page, pageSize: PAGE_SIZE }),
    queryFn: () => listDailyAttendance({ date, departmentId, search, page, pageSize: PAGE_SIZE }),
  })

  const boardDate = date || dailyQuery.data?.date || ''
  const rows = dailyQuery.data?.items ?? []
  const total = dailyQuery.data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))

  function changeDate(nextDate) {
    setDate(nextDate)
    setPage(1)
  }

  function changeDepartment(nextDepartment) {
    setDepartmentId(nextDepartment)
    setPage(1)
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
          onChange={(event) => changeDate(event.target.value)}
        />
        <Input
          id="attendance-search"
          name="search"
          label="Search"
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value)
            setPage(1)
          }}
          placeholder="Name, email, or employee ID"
          maxLength={100}
          autoComplete="off"
        />
        {canFilterDepartments ? (
          <Select
            id="attendance-department"
            label="Department"
            value={departmentId}
            onChange={changeDepartment}
            options={[
              { value: '', label: 'All departments' },
              ...(departmentsQuery.data ?? []).map((department) => ({
                value: department.id,
                label: department.name,
              })),
            ]}
          />
        ) : null}
      </Filters>

      <Toolbar>
        <p>
          {dailyQuery.isSuccess
            ? `${total} ${total === 1 ? 'employee' : 'employees'} on ${formatIsoDate(dailyQuery.data.date)}`
            : 'Attendance'}
        </p>
      </Toolbar>

      {statusesQuery.isError ? <FormError>{statusesQuery.error.message || 'Could not load statuses'}</FormError> : null}
      {dailyQuery.isPending ? <Status>Loading attendance.</Status> : null}
      {dailyQuery.isError ? <FormError>{dailyQuery.error.message || 'Could not load attendance'}</FormError> : null}
      {dailyQuery.isSuccess ? <AttendanceTable rows={rows} onSelect={setSelected} /> : null}

      {dailyQuery.isSuccess && total > PAGE_SIZE ? (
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
        {selected && boardDate ? (
          <AttendanceDayDialog
            employee={selected.employee}
            date={boardDate}
            statuses={statusesQuery.data ?? []}
            canManage={canManage}
            onClose={() => setSelected(null)}
          />
        ) : null}
      </Modal>
    </Page>
  )
}
