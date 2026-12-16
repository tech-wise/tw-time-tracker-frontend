import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Modal from '../../../components/common/Modal'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import DepartmentForm from '../components/DepartmentForm'
import DepartmentTable from '../components/DepartmentTable'
import {
  createDepartment,
  deleteDepartment,
  fieldErrors,
  hasPermission,
  listDepartments,
  updateDepartment,
} from '../services/departmentService'

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Toolbar = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  '& p': { color: tokens.textSecondary, fontSize: 13 },
})

const Status = styled('p')({
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  color: tokens.red,
  fontSize: 13,
})

const Confirm = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  maxWidth: 460,
  '& p': { color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5 },
  '& strong': { color: tokens.text },
})

const ConfirmActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

export default function DepartmentsPage() {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const canManage = hasPermission(user, 'departments.manage')
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const departmentsQuery = useQuery({
    queryKey: queryKeys.departments,
    queryFn: listDepartments,
    enabled: Boolean(user) && !user.mustChangePassword,
  })

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing?.id ? updateDepartment({ id: editing.id, ...payload }) : createDepartment(payload),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.departments })
      setEditing(null)
      setFormError('')
      dispatch.success(result.message || 'Request completed.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.departments })
      setRemoving(null)
      setDeleteError('')
      dispatch.success(result.message || 'Deletion successful.')
    },
  })

  const departments = departmentsQuery.data ?? []

  function openCreate() {
    setFormError('')
    setEditing({ id: null, code: '', name: '' })
  }

  function openEdit(department) {
    setFormError('')
    setEditing(department)
  }

  function openDelete(department) {
    setDeleteError('')
    setRemoving(department)
  }

  async function handleSave(payload) {
    setFormError('')
    try {
      await saveMutation.mutateAsync(payload)
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setFormError(fields.code || fields.name || error.message || 'Could not save the department')
      dispatch.error(error.message || 'Could not save the department')
    }
  }

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteMutation.mutateAsync(removing.id)
    } catch (error) {
      const message = error.message || 'Could not delete the department'
      setDeleteError(message)
      dispatch.error(message)
    }
  }

  return (
    <Page>
      <Toolbar>
        <p>
          {departmentsQuery.isSuccess
            ? `${departments.length} ${departments.length === 1 ? 'department' : 'departments'}`
            : 'Departments'}
        </p>
        <ToolbarActions>
          <RefreshButton
            onClick={() => departmentsQuery.refetch()}
            fetching={departmentsQuery.isFetching}
          />
          {canManage ? <Button onClick={openCreate}>Add department</Button> : null}
        </ToolbarActions>
      </Toolbar>

      {departmentsQuery.isPending ? <Status>Loading departments.</Status> : null}
      {departmentsQuery.isError ? (
        <FormError>{departmentsQuery.error.message || 'Could not load departments'}</FormError>
      ) : null}
      {departmentsQuery.isSuccess ? (
        <DepartmentTable
          departments={departments}
          canManage={canManage}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      ) : null}

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? 'Edit department' : 'Add department'}
        onClose={() => {
          if (saveMutation.isPending) return
          setEditing(null)
          setFormError('')
        }}
      >
        {editing ? (
          <DepartmentForm
            key={editing.id ?? 'new'}
            department={editing.id ? editing : null}
            submitting={saveMutation.isPending}
            serverError={formError}
            onSubmit={handleSave}
            onCancel={() => {
              setEditing(null)
              setFormError('')
            }}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(removing)}
        title="Delete department"
        onClose={() => {
          if (deleteMutation.isPending) return
          setRemoving(null)
          setDeleteError('')
        }}
      >
        {removing ? (
          <Confirm>
            <p>
              Delete <strong>{removing.name}</strong> ({removing.code})? A department that still has employees stays
              in the list.
            </p>
            {deleteError ? <FormError>{deleteError}</FormError> : null}
            <ConfirmActions>
              <Button
                variant="secondary"
                onClick={() => {
                  setRemoving(null)
                  setDeleteError('')
                }}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Deleting' : 'Delete'}
              </Button>
            </ConfirmActions>
          </Confirm>
        ) : null}
      </Modal>
    </Page>
  )
}
