import Switch from '@mui/material/Switch'
import { styled } from '@mui/material/styles'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'

const groupLabels = {
  departments: 'Departments',
  employees: 'Employees',
  attendance: 'Attendance',
  exceptions: 'Exceptions',
  salary: 'Salary',
  roles: 'Roles',
  permissions: 'Permissions',
}

const CEO_LOCKED = new Set(['roles.read', 'roles.manage', 'permissions.read', 'permissions.assign'])

function groupOf(slug) {
  return slug.split('.')[0]
}

function lockedFor(role, slug) {
  return role?.slug === 'CEO' && CEO_LOCKED.has(slug)
}

function validate(values) {
  const errors = {}
  const name = values.name.trim()
  if (!name) errors.name = 'Name is required'
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer'
  if (values.description.trim().length > 255) errors.description = 'Description must be 255 characters or fewer'
  return errors
}

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  '& > p': { color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const Slug = styled('p')({
  display: 'inline-flex',
  alignItems: 'center',
  width: 'fit-content',
  height: 24,
  margin: 0,
  padding: '0 8px',
  borderRadius: 999,
  background: tokens.brandSoft,
  color: tokens.brandForeground,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.04em',
})

const Note = styled('textarea')({
  width: '100%',
  minHeight: 72,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
  resize: 'vertical',
  font: 'inherit',
  color: tokens.text,
  '&:focus': { outline: 'none', borderColor: tokens.brand },
  '&::placeholder': { color: tokens.textMuted },
  '&:disabled': {
    background: tokens.surfaceMuted,
    color: tokens.textMuted,
    resize: 'none',
  },
})

const Field = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  '& label': { fontSize: 13, fontWeight: 600, color: tokens.textSecondary },
})

const ErrorText = styled('p')({
  margin: 0,
  fontSize: 12,
  color: tokens.redForeground,
})

const FormError = styled('p')({
  '&&': { margin: 0, color: tokens.redForeground, fontSize: 13 },
})

const Groups = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Group = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  '& h3': { fontSize: 13, fontWeight: 650, color: tokens.text },
})

const Row = styled('label')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '8px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
})

const Copy = styled('span')({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  minWidth: 0,
  '& strong': { fontSize: 13, fontWeight: 600, color: tokens.text },
  '& span': { fontSize: 12, color: tokens.textSecondary, lineHeight: 1.4 },
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

export default function RoleForm({
  role,
  catalog = [],
  canEditDetails,
  canEditPermissions,
  showPermissions,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(role.name)
  const [description, setDescription] = useState(role.description ?? '')
  const [selected, setSelected] = useState(() => new Set(role.permissions.map((permission) => permission.slug)))
  const [errors, setErrors] = useState({})
  const canSave = canEditDetails || canEditPermissions

  const groups = useMemo(() => {
    const buckets = new Map()
    for (const permission of catalog) {
      const key = groupOf(permission.slug)
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(permission)
    }
    return [...buckets.entries()]
  }, [catalog])

  function toggle(slug) {
    if (!canEditPermissions || lockedFor(role, slug)) return
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return
    const nextErrors = canEditDetails ? validate({ name, description }) : {}
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const permissions = new Set(canEditPermissions ? selected : role.permissions.map((permission) => permission.slug))
    if (role.slug === 'CEO') {
      for (const slug of CEO_LOCKED) permissions.add(slug)
    }
    onSubmit({
      name: canEditDetails ? name.trim() : role.name,
      description: canEditDetails ? description.trim() : (role.description ?? ''),
      permissions: [...permissions],
    })
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>
        {canEditDetails && canEditPermissions
          ? 'Change the name or description, then turn each permission on or off. The slug stays the same.'
          : canEditDetails
            ? 'Change the name or description. The slug stays the same.'
            : canEditPermissions
              ? 'Turn each permission on or off. The name and slug stay the same.'
              : 'This role is view only. The slug stays the same.'}
      </p>
      <Slug>{role.slug}</Slug>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Input
        id="role-name"
        name="name"
        label="Name"
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          setErrors((current) => ({ ...current, name: undefined }))
        }}
        error={errors.name}
        maxLength={100}
        autoComplete="off"
        disabled={!canEditDetails}
        compact
      />
      <Field>
        <label htmlFor="role-description">Description</label>
        <Note
          id="role-description"
          value={description}
          maxLength={255}
          placeholder="Optional"
          disabled={!canEditDetails}
          aria-invalid={Boolean(errors.description)}
          onChange={(event) => {
            setDescription(event.target.value)
            setErrors((current) => ({ ...current, description: undefined }))
          }}
        />
        {errors.description ? <ErrorText>{errors.description}</ErrorText> : null}
      </Field>
      {showPermissions ? (
        <Groups>
          {groups.map(([key, permissions]) => (
            <Group key={key}>
              <h3>{groupLabels[key] ?? key}</h3>
              {permissions.map((permission) => (
                <Row key={permission.slug}>
                  <Copy>
                    <strong>{permission.description}</strong>
                    <span>{permission.slug}{lockedFor(role, permission.slug) ? ' · required for CEO' : ''}</span>
                  </Copy>
                  <Switch
                    checked={selected.has(permission.slug)}
                    onChange={() => toggle(permission.slug)}
                    disabled={!canEditPermissions || lockedFor(role, permission.slug)}
                    disableRipple
                    slotProps={{ input: { 'aria-label': permission.description } }}
                    sx={{
                      '& .MuiSwitch-switchBase.Mui-checked': { color: tokens.brandForeground },
                      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: tokens.brand, opacity: 1 },
                      '& .MuiSwitch-switchBase.Mui-disabled.Mui-checked': { color: tokens.brandForeground },
                      '& .MuiSwitch-switchBase.Mui-disabled.Mui-checked + .MuiSwitch-track': { backgroundColor: tokens.brand, opacity: 0.45 },
                    }}
                  />
                </Row>
              ))}
            </Group>
          ))}
        </Groups>
      ) : null}
      <Actions>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting || !canSave}>
          {submitting ? 'Saving' : 'Save changes'}
        </Button>
      </Actions>
    </Form>
  )
}
