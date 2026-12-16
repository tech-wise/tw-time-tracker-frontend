import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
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
import { listAttendanceStatuses, listUnmarkedAttendance } from '../services/attendanceApi'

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

export default function UnmarkedAttendancePage() {
  const { user } = useAuth()
  const canManage = hasPermission(user, 'attendance.manage')
  const canFilterDepartments = hasPermission(user, 'departments.read')
  const canReadEmployees = hasPermission(user, 'employees.read')
  const [departmentIds, setDepartmentIds] = useState([])
  const [employeeIds, setEmployeeIds] = useState([])
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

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

  const filters = useMemo(
    () => ({ departmentIds, employeeIds, page, pageSize: PAGE_SIZE }),
    [departmentIds, employeeIds, page],
  )
  const unmarkedQuery = useQuery({
    queryKey: queryKeys.attendanceUnmarked(filters),
    queryFn: () => listUnmarkedAttendance(filters),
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

  return (
    <Page>
      <Status>
        Previous month stays listed through the 2nd of this month (e.g. December through 2 January). After that, those days are locked and cannot be marked.
      </Status>

      {canFilterDepartments || canReadEmployees ? (
      <Filters>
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
      ) : null}

      {unmarkedQuery.isError ? <FormError>{unmarkedQuery.error?.message || 'Request failed'}</FormError> : null}

      <Toolbar>
        <p>
          {unmarkedQuery.isSuccess
            ? `${total} with unmarked weekdays (${formatIsoDate(unmarkedQuery.data.from)} – ${formatIsoDate(unmarkedQuery.data.to)})`
            : 'Unmarked weekdays'}
        </p>
        <ToolbarActions>
          <RefreshButton onClick={() => unmarkedQuery.refetch()} fetching={unmarkedQuery.isFetching} />
        </ToolbarActions>
      </Toolbar>

      {unmarkedQuery.isPending ? <Status>Loading unmarked days.</Status> : null}
      {unmarkedQuery.isSuccess ? (
        <AttendanceTable
          rows={rows}
          showDate
          onSelect={setSelected}
          emptyLabel="No unmarked weekdays in this range."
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
