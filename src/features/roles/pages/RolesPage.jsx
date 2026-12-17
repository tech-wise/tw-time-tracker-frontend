import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import RoleForm from '../components/RoleForm'
import RoleTable from '../components/RoleTable'
import {
  fieldErrors,
  getRole,
  listPermissions,
  listRoles,
  replaceRolePermissions,
  updateRole,
  createRole,
  deleteRole,
} from '../services/roleService'

function samePermissions(left, right) {
  const a = [...left].sort()
  const b = [...right].sort()
  return a.length === b.length && a.every((slug, index) => slug === b[index])
}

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
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5 },
})

const ConfirmActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

const CreateForm = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  '& > p': { margin: 0, color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

export default function RolesPage() {
  const { user, refreshUser } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const [editingId, setEditingId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const canManage = hasPermission(user, 'roles.manage')
  const canReadPermissions = hasPermission(user, 'permissions.read')
  const canAssign = hasPermission(user, 'permissions.assign')
  const canEditPermissions = canAssign && canReadPermissions
  const showActions = canManage || canReadPermissions || canAssign

  const rolesQuery = useQuery({
    queryKey: queryKeys.roles,
    queryFn: listRoles,
    enabled: Boolean(user) && !user.mustChangePassword,
  })
  const permissionsQuery = useQuery({
    queryKey: queryKeys.permissions,
    queryFn: listPermissions,
    enabled: Boolean(user) && !user.mustChangePassword && canReadPermissions,
  })
  const roleQuery = useQuery({
    queryKey: queryKeys.role(editingId),
    queryFn: () => getRole(editingId),
    enabled: Boolean(editingId),
  })

  const saveMutation = useMutation({
    mutationFn: async ({ role, name, description, permissions, editDetails, editPermissions }) => {
      const nextDescription = description ? description : null
      const nameChanged = editDetails && (name !== role.name || nextDescription !== (role.description ?? null))
      const currentSlugs = role.permissions.map((permission) => permission.slug)
      const permissionsChanged = editPermissions && !samePermissions(currentSlugs, permissions)
      let message = ''
      if (nameChanged) {
        const result = await updateRole({ id: role.id, name, description: nextDescription })
        message = result.message
      }
      if (permissionsChanged) {
        const result = await replaceRolePermissions({ id: role.id, permissions })
        message = result.message
        await refreshUser()
      }
      return { message, changed: nameChanged || permissionsChanged }
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.roles })
      if (editingId) await queryClient.invalidateQueries({ queryKey: queryKeys.role(editingId) })
      setEditingId(null)
      setFormError('')
      if (result.changed) dispatch.success(result.message || 'Updated successfully.')
    },
  })

  const createMutation = useMutation({
    mutationFn: createRole,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.roles })
      setCreating(false)
      setFormError('')
      dispatch.success(result.message || 'Creation successful.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteRole,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.roles })
      setRemoving(null)
      setDeleteError('')
      dispatch.success(result.message || 'Deletion successful.')
    },
  })

  const roles = rolesQuery.data ?? []

  function openEdit(role) {
    setFormError('')
    setEditingId(role.id)
  }

  function closeEdit() {
    if (saveMutation.isPending) return
    setEditingId(null)
    setFormError('')
  }

  async function handleCreate(payload) {
    setFormError('')
    try {
      await createMutation.mutateAsync(payload)
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      const message = fields.slug || fields.name || fields.description || error.message || 'Could not create the role'
      setFormError(message)
      dispatch.error(error.message || 'Could not create the role')
    }
  }

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteMutation.mutateAsync(removing.id)
    } catch (error) {
      setDeleteError(error.message || 'Could not delete the role')
      dispatch.error(error.message || 'Could not delete the role')
    }
  }

  async function handleSave(payload) {
    setFormError('')
    try {
      await saveMutation.mutateAsync({
        role: roleQuery.data,
        ...payload,
        editDetails: canManage,
        editPermissions: canEditPermissions,
      })
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      const message = fields.name || fields.description || fields.permissions || error.message || 'Could not update the role'
      setFormError(message)
      dispatch.error(error.message || 'Could not update the role')
      await queryClient.invalidateQueries({ queryKey: queryKeys.roles })
      if (editingId) await queryClient.invalidateQueries({ queryKey: queryKeys.role(editingId) })
    }
  }

  return (
    <Page>
      <Toolbar>
        <p>
          {rolesQuery.isSuccess
            ? `${roles.length} ${roles.length === 1 ? 'role' : 'roles'}`
            : 'Roles'}
        </p>
        <ToolbarActions>
          <RefreshButton onClick={() => rolesQuery.refetch()} fetching={rolesQuery.isFetching} />
          {/* Temporarily hidden
          {canManage ? (
            <Button type="button" onClick={() => { setFormError(''); setCreating(true) }}>
              Add role
            </Button>
          ) : null}
          */}
        </ToolbarActions>
      </Toolbar>

      {rolesQuery.isPending ? <Status>Loading roles.</Status> : null}
      {rolesQuery.isError ? (
        <FormError>{rolesQuery.error.message || 'Could not load roles'}</FormError>
      ) : null}
      {rolesQuery.isSuccess ? (
        <RoleTable roles={roles} onEdit={openEdit} onDelete={(role) => { setDeleteError(''); setRemoving(role) }} canDelete={canManage} showActions={showActions} />
      ) : null}

      <Modal open={Boolean(editingId)} title="Edit role" onClose={closeEdit}>
        {roleQuery.isPending || (canReadPermissions && !permissionsQuery.isFetched) ? <Status>Loading role.</Status> : null}
        {roleQuery.isError ? <FormError>{roleQuery.error.message || 'Could not load the role'}</FormError> : null}
        {canReadPermissions && permissionsQuery.isError ? (
          <FormError>{permissionsQuery.error.message || 'Could not load permissions'}</FormError>
        ) : null}
        {roleQuery.data && (!canReadPermissions || permissionsQuery.isFetched) ? (
          <RoleForm
            key={`${roleQuery.data.id}-${roleQuery.data.updatedAt}`}
            role={roleQuery.data}
            catalog={permissionsQuery.data ?? []}
            canEditDetails={canManage}
            canEditPermissions={canEditPermissions}
            showPermissions={canReadPermissions && Boolean(permissionsQuery.data)}
            submitting={saveMutation.isPending}
            serverError={formError}
            onSubmit={handleSave}
            onCancel={closeEdit}
          />
        ) : null}
      </Modal>

      <Modal open={creating} title="Add role" onClose={() => !createMutation.isPending && setCreating(false)}>
        {creating ? (
          <CreateRoleForm
            submitting={createMutation.isPending}
            serverError={formError}
            onSubmit={handleCreate}
            onCancel={() => setCreating(false)}
          />
        ) : null}
      </Modal>

      <Modal open={Boolean(removing)} title="Delete role" onClose={() => !deleteMutation.isPending && setRemoving(null)}>
        {removing ? (
          <Confirm>
            <p>
              Delete {removing.name}? System roles cannot be deleted, and a role still assigned to someone stays in place.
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

function CreateRoleForm({ submitting, serverError, onSubmit, onCancel }) {
  const [slug, setSlug] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    const nextSlug = slug.trim().toUpperCase()
    if (!/^[A-Z][A-Z0-9_]{1,49}$/.test(nextSlug)) next.slug = 'Use 2 to 50 upper-case letters, digits, or underscores, starting with a letter'
    if (!name.trim()) next.name = 'Name is required'
    if (description.trim().length > 255) next.description = 'Description must be 255 characters or fewer'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    onSubmit({ slug: nextSlug, name: name.trim(), description: description.trim() ? description.trim() : null })
  }

  return (
    <CreateForm onSubmit={handleSubmit} noValidate>
      <p>A new role starts with no permissions. Assign them after it is created.</p>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Input id="role-slug" name="slug" label="Slug" value={slug} onChange={(event) => setSlug(event.target.value)} error={errors.slug} autoComplete="off" maxLength={50} compact />
      <Input id="role-create-name" name="name" label="Name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} autoComplete="off" maxLength={100} compact />
      <Input id="role-create-description" name="description" label="Description" value={description} onChange={(event) => setDescription(event.target.value)} error={errors.description} placeholder="Optional" autoComplete="off" maxLength={255} compact />
      <ConfirmActions>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving' : 'Add role'}
        </Button>
      </ConfirmActions>
    </CreateForm>
  )
}
