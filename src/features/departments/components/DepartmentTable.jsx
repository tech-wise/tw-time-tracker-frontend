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

const Code = styled('span')({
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

const Delete = styled('button')({
  color: `${tokens.redForeground} !important`,
  '&:hover': { background: `${tokens.redSoft} !important` },
})

export default function DepartmentTable({
  departments,
  canManage,
  onEdit,
  onDelete,
  emptyLabel = 'No departments yet.',
}) {
  const columns = [
    {
      key: 'code',
      header: 'Code',
      width: '140px',
      render: (department) => <Code>{department.code}</Code>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (department) => <Name>{department.name}</Name>,
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      width: '160px',
      sortValue: (department) => department.updatedAt,
      render: (department) => formatWhen(department.updatedAt),
    },
  ]

  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Action',
      width: '110px',
      render: (department) => (
        <Actions>
          <button type="button" aria-label={`Edit ${department.name}`} onClick={() => onEdit(department)}>
            <Icon name="edit" size={20} />
          </button>
          <Delete type="button" aria-label={`Delete ${department.name}`} onClick={() => onDelete(department)}>
            <Icon name="trash" size={20} />
          </Delete>
        </Actions>
      ),
    })
  }

  return (
    <DataTable
      columns={columns}
      rows={departments}
      getRowKey={(department) => department.id}
      emptyLabel={emptyLabel}
    />
  )
}
