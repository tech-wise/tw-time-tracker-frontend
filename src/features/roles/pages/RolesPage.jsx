import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Modal from '../../../components/common/Modal'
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

export default function RolesPage() {
  const { user, refreshUser } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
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
      </Toolbar>

      {rolesQuery.isPending ? <Status>Loading roles.</Status> : null}
      {rolesQuery.isError ? (
        <FormError>{rolesQuery.error.message || 'Could not load roles'}</FormError>
      ) : null}
      {rolesQuery.isSuccess ? <RoleTable roles={roles} onEdit={openEdit} showActions={showActions} /> : null}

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
    </Page>
  )
}
