import { styled } from '@mui/material/styles'
import Icon from '../../../components/common/Icon'
import DataTable from '../../../components/data-display/DataTable'
import { tokens } from '../../../theme'

function formatWhen(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

const Slug = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  height: 24,
  padding: '0 8px',
  borderRadius: 999,
  background: tokens.brandSoft,
  color: tokens.brandForeground,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.04em',
})

const Name = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

const Muted = styled('span')({
  color: tokens.textSecondary,
})

const System = styled('span', {
  shouldForwardProp: (prop) => prop !== 'system',
})(({ system }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  height: 24,
  padding: '0 8px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 650,
  background: system ? tokens.brandSoft : tokens.neutralSoft,
  color: system ? tokens.brandForeground : tokens.neutralForeground,
}))

const Actions = styled('span')({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  '& button': {
    display: 'grid',
    placeItems: 'center',
    width: 32,
    height: 32,
    border: 0,
    borderRadius: 8,
    background: 'transparent',
    padding: 0,
    color: tokens.brandForeground,
    '&:hover': { background: tokens.brandSoft },
  },
})

export default function RoleTable({ roles, onEdit, onDelete, canDelete = false, showActions = true }) {
  const columns = [
    {
      key: 'slug',
      header: 'Slug',
      width: '180px',
      render: (role) => <Slug>{role.slug}</Slug>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (role) => <Name>{role.name}</Name>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (role) => (role.description ? role.description : <Muted>—</Muted>),
    },
    {
      key: 'isSystem',
      header: 'Type',
      width: '120px',
      render: (role) => <System system={role.isSystem}>{role.isSystem ? 'System' : 'Custom'}</System>,
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      width: '140px',
      sortValue: (role) => role.updatedAt,
      render: (role) => formatWhen(role.updatedAt),
    },
  ]

  if (showActions) {
    columns.push({
      key: 'actions',
      header: 'Action',
      width: '110px',
      render: (role) => (
        <Actions>
          <button type="button" aria-label={`Edit ${role.name}`} onClick={() => onEdit(role)}>
            <Icon name="edit" size={20} />
          </button>
          {canDelete && !role.isSystem ? (
            <button type="button" aria-label={`Delete ${role.name}`} onClick={() => onDelete(role)}>
              <Icon name="trash" size={18} />
            </button>
          ) : null}
        </Actions>
      ),
    })
  }

  return (
    <DataTable
      columns={columns}
      rows={roles}
      getRowKey={(role) => role.id}
      emptyLabel="No roles yet."
      minWidth="860px"
    />
  )
}
