import { styled } from '@mui/material/styles'
import Icon from '../../../components/common/Icon'
import DataTable from '../../../components/data-display/DataTable'
import { tokens } from '../../../theme'
import { formatIsoDate } from '../../attendance/format'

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
    cursor: 'pointer',
    '&:hover': { background: tokens.brandSoft },
  },
})

const Delete = styled('button')({
  color: `${tokens.redForeground} !important`,
  '&:hover': { background: `${tokens.redSoft} !important` },
})

export default function HolidayTable({ holidays, canManage, onEdit, onDelete }) {
  const columns = [
    {
      key: 'date',
      header: 'Date',
      width: '160px',
      render: (holiday) => formatIsoDate(holiday.date),
    },
    {
      key: 'name',
      header: 'Name',
      render: (holiday) => <Name>{holiday.name}</Name>,
    },
  ]

  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Action',
      width: '110px',
      render: (holiday) => (
        <Actions>
          <button type="button" aria-label={`Edit ${holiday.name}`} onClick={() => onEdit(holiday)}>
            <Icon name="edit" size={20} />
          </button>
          <Delete type="button" aria-label={`Delete ${holiday.name}`} onClick={() => onDelete(holiday)}>
            <Icon name="trash" size={20} />
          </Delete>
        </Actions>
      ),
    })
  }

  return (
    <DataTable
      columns={columns}
      rows={holidays}
      getRowKey={(holiday) => holiday.id}
      emptyLabel="No holidays in this year."
      minWidth="520px"
    />
  )
}
