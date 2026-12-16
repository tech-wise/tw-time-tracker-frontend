import { styled } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import MultiSelect from '../../../components/common/MultiSelect'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import Select from '../../../components/common/Select'
import DataTable from '../../../components/data-display/DataTable'
import StatCard from '../../../components/data-display/StatCard'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import { listDepartments } from '../../departments/services/departmentService'
import EmployeeDetail from '../components/EmployeeDetail'
import EmployeeForm from '../components/EmployeeForm'
import EmployeeName from '../components/EmployeeName'
import { employeeName, employmentStatuses, statusLabel } from '../labels'
import {
  createEmployee,
  deleteEmployee,
  fieldErrors,
  getEmployee,
  listEmployees,
  updateEmployee,
} from '../services/employeeApi'

const PAGE_SIZE = 20

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Stats = styled('section')({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 14,
  '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  '@media (max-width: 640px)': { gridTemplateColumns: '1fr' },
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

const Actions = styled('span')({
  display: 'flex',
  alignItems: 'center',
  '& button': {
    display: 'grid',
    placeItems: 'center',
    width: 32,
    height: 32,
    border: 0,
    borderRadius: 8,
    background: 'transparent',
    padding: 0,
    color: tokens.brand,
    '&:hover': { background: tokens.brandSoft },
  },
})

const Confirm = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5 },
})

const ConfirmActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

function useEmployeeTotal(filters, enabled) {
  return useQuery({
    queryKey: queryKeys.employees({ ...filters, page: 1, pageSize: 1 }),
    queryFn: () => listEmployees({ ...filters, page: 1, pageSize: 1 }),
    enabled,
    select: (data) => data?.total ?? 0,
  })
}

export default function EmployeesPage() {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const canManage = hasPermission(user, 'employees.manage')
  const canReadDepartments = hasPermission(user, 'departments.read')
  const canReadSalary = hasPermission(user, 'salary.read')
  const canManageSalary = hasPermission(user, 'salary.manage')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [departmentIds, setDepartmentIds] = useState([])
  const [employmentStatus, setEmploymentStatus] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const filters = {
    departmentIds: departmentIds.length > 0 ? departmentIds : undefined,
    employmentStatus,
    search,
    page,
    pageSize: PAGE_SIZE,
  }
  const employeesQuery = useQuery({
    queryKey: queryKeys.employees(filters),
    queryFn: () => listEmployees(filters),
  })
  const departmentsQuery = useQuery({
    queryKey: queryKeys.departments,
    queryFn: listDepartments,
    enabled: canReadDepartments,
  })
  const selectedQuery = useQuery({
    queryKey: queryKeys.employee(selectedId),
    queryFn: () => getEmployee(selectedId),
    enabled: Boolean(selectedId),
  })
  const totalCount = useEmployeeTotal({}, true)
  const permanentCount = useEmployeeTotal({ employmentStatus: 'PERMANENT' }, true)
  const probationCount = useEmployeeTotal({ employmentStatus: 'PROBATION' }, true)
  const resignedCount = useEmployeeTotal({ employmentStatus: 'RESIGNED' }, true)
  const terminatedCount = useEmployeeTotal({ employmentStatus: 'TERMINATED' }, true)

  const saveMutation = useMutation({
    mutationFn: ({ values, file }) => (editing?.id ? updateEmployee(editing.id, values, file) : createEmployee(values, file)),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['employees'] })
      setEditing(null)
      setFormError('')
      dispatch.success(result.message || 'Request completed.')
    },
  })
  const deleteMutation = useMutation({
    mutationFn: deleteEmployee,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['employees'] })
      setRemoving(null)
      setSelectedId(null)
      setDeleteError('')
      dispatch.success(result.message || 'Deletion successful.')
    },
  })

  const rows = employeesQuery.data?.items ?? []
  const total = employeesQuery.data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const left = (resignedCount.data ?? 0) + (terminatedCount.data ?? 0)

  async function refreshEmployee(message) {
    await queryClient.invalidateQueries({ queryKey: ['employees'] })
    if (selectedId) await queryClient.invalidateQueries({ queryKey: queryKeys.employee(selectedId) })
    if (selectedId) await queryClient.invalidateQueries({ queryKey: queryKeys.employeeStatusHistory(selectedId) })
    if (selectedId) await queryClient.invalidateQueries({ queryKey: queryKeys.employeeExceptions(selectedId) })
    if (selectedId) await queryClient.invalidateQueries({ queryKey: queryKeys.salaryRate(selectedId) })
    if (message) dispatch.success(message)
  }

  async function handleSave(values, file) {
    setFormError('')
    try {
      await saveMutation.mutateAsync({ values, file })
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      const message = Object.values(fields)[0] || error.message || 'Could not save the employee'
      setFormError(message)
      dispatch.error(error.message || 'Could not save the employee')
    }
  }

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteMutation.mutateAsync(removing.id)
    } catch (error) {
      setDeleteError(error.message || 'Could not delete the employee')
      dispatch.error(error.message || 'Could not delete the employee')
    }
  }

  const columns = [
    { key: 'employeeId', header: 'Employee ID', width: '140px', render: (employee) => employee.employeeId },
    { key: 'name', header: 'Name', render: (employee) => <EmployeeName employee={employee} /> },
    { key: 'department', header: 'Department', render: (employee) => employee.department?.name || '—' },
    { key: 'designation', header: 'Designation', render: (employee) => employee.designation || '—' },
    { key: 'status', header: 'Status', width: '140px', render: (employee) => statusLabel(employee.employmentStatus) },
    { key: 'login', header: 'Login', width: '120px', render: (employee) => (employee.userId ? 'Admin' : '—') },
  ]
  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Action',
      width: '72px',
      render: (employee) => (
        <Actions onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            aria-label={`Edit ${employeeName(employee)}`}
            onClick={() => {
              setFormError('')
              setEditing(employee)
            }}
          >
            <Icon name="edit" size={20} />
          </button>
        </Actions>
      ),
    })
  }

  return (
    <Page>
      <Stats>
        <StatCard label="Employees" value={totalCount.data ?? '—'} />
        <StatCard label="Permanent" value={permanentCount.data ?? '—'} />
        <StatCard label="Probation" value={probationCount.data ?? '—'} />
        <StatCard label="Left" value={resignedCount.isSuccess && terminatedCount.isSuccess ? left : '—'} />
      </Stats>

      <Filters>
        <Input
          id="employee-search"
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
        <Select
          id="employee-status-filter"
          label="Status"
          value={employmentStatus}
          onChange={(next) => {
            setEmploymentStatus(next)
            setPage(1)
          }}
          options={[{ value: '', label: 'All statuses' }, ...employmentStatuses.map((status) => ({ value: status, label: statusLabel(status) }))]}
        />
        {canReadDepartments ? (
          <MultiSelect
            id="employee-department-filter"
            label="Departments"
            values={departmentIds}
            onChange={(next) => {
              setDepartmentIds(next)
              setPage(1)
            }}
            emptyLabel="All departments"
            options={(departmentsQuery.data ?? []).map((department) => ({
              value: department.id,
              label: department.name,
            }))}
          />
        ) : null}
      </Filters>

      <Toolbar>
        <p>{employeesQuery.isSuccess ? `${total} ${total === 1 ? 'employee' : 'employees'}` : 'Employees'}</p>
        <ToolbarActions>
          <RefreshButton onClick={() => employeesQuery.refetch()} fetching={employeesQuery.isFetching} />
          {canManage ? (
            <Button
              type="button"
              onClick={() => {
                setFormError('')
                setEditing({ id: null })
              }}
            >
              Add employee
            </Button>
          ) : null}
        </ToolbarActions>
      </Toolbar>

      {employeesQuery.isPending ? <Status>Loading employees.</Status> : null}
      {employeesQuery.isError ? <FormError>{employeesQuery.error.message || 'Could not load employees'}</FormError> : null}
      {employeesQuery.isSuccess ? (
        <DataTable columns={columns} rows={rows} getRowKey={(employee) => employee.id} onRowClick={(employee) => setSelectedId(employee.id)} emptyLabel="No employees match." minWidth="860px" />
      ) : null}

      {employeesQuery.isSuccess && total > PAGE_SIZE ? (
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

      <Modal open={Boolean(editing)} title={editing?.id ? 'Edit employee' : 'Add employee'} onClose={() => !saveMutation.isPending && setEditing(null)}>
        {editing ? (
          <EmployeeForm
            key={editing.id || 'new'}
            employee={editing.id ? editing : null}
            departments={departmentsQuery.data ?? []}
            departmentsReady={!canReadDepartments || departmentsQuery.isFetched}
            submitting={saveMutation.isPending}
            serverError={formError}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Modal>

      <Modal open={Boolean(selectedId)} title="Employee" onClose={() => setSelectedId(null)}>
        {selectedQuery.isPending ? <Status>Loading employee.</Status> : null}
        {selectedQuery.isError ? <FormError>{selectedQuery.error.message || 'Could not load the employee'}</FormError> : null}
        {selectedQuery.data ? (
          <EmployeeDetail
            employee={selectedQuery.data}
            canManage={canManage}
            canReadSalary={canReadSalary}
            canManageSalary={canManageSalary}
            onEdit={() => {
              setFormError('')
              setEditing(selectedQuery.data)
            }}
            onDelete={() => {
              setDeleteError('')
              setRemoving(selectedQuery.data)
            }}
            onChanged={refreshEmployee}
          />
        ) : null}
      </Modal>

      <Modal open={Boolean(removing)} title="Delete employee" onClose={() => !deleteMutation.isPending && setRemoving(null)}>
        {removing ? (
          <Confirm>
            <p>
              Delete {employeeName(removing)} ({removing.employeeId})? This removes the employee and their status history.
            </p>
            {deleteError ? <FormError>{deleteError}</FormError> : null}
            <ConfirmActions>
              <Button type="button" variant="secondary" onClick={() => setRemoving(null)} disabled={deleteMutation.isPending}>
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Deleting' : 'Delete'}
              </Button>
            </ConfirmActions>
          </Confirm>
        ) : null}
      </Modal>
    </Page>
  )
}
