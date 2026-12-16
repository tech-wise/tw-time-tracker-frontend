import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Modal from '../../../components/common/Modal'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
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
import styles from './DepartmentsPage.module.css'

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
    <section className={styles.page}>
      <div className={styles.toolbar}>
        <p>
          {departmentsQuery.isSuccess
            ? `${departments.length} ${departments.length === 1 ? 'department' : 'departments'}`
            : 'Departments'}
        </p>
        {canManage ? <Button onClick={openCreate}>Add department</Button> : null}
      </div>

      {departmentsQuery.isPending ? <p className={styles.status}>Loading departments.</p> : null}
      {departmentsQuery.isError ? (
        <p className={styles.formError}>{departmentsQuery.error.message || 'Could not load departments'}</p>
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
          <div className={styles.confirm}>
            <p>
              Delete <strong>{removing.name}</strong> ({removing.code})? A department that still has employees stays
              in the list.
            </p>
            {deleteError ? <p className={styles.formError}>{deleteError}</p> : null}
            <div className={styles.confirmActions}>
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
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  )
}
