import { styled } from '@mui/material/styles'
import DataTable from '../../../components/data-display/DataTable'
import { tokens } from '../../../theme'
import EmployeeName from '../../employees/components/EmployeeName'
import { formatClock, formatIsoDate, sourceLabel, statusTone } from '../format'

const Muted = styled('span')({
  color: tokens.textSecondary,
})

const Pill = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  height: 24,
  padding: '0 8px',
  borderRadius: 999,
  background: tone.background,
  color: tone.color,
  fontSize: 12,
  fontWeight: 650,
  whiteSpace: 'nowrap',
}))

export default function AttendanceTable({
  rows,
  onSelect,
  showDate = false,
  emptyLabel = 'No employees match this day.',
  sortKey,
  sortDirection,
  onSortChange,
}) {
  const columns = [
    ...(showDate
      ? [
          {
            key: 'date',
            header: 'Date',
            width: '130px',
            render: (row) => formatIsoDate(row.date),
          },
        ]
      : []),
    {
      key: 'employeeId',
      header: 'Employee ID',
      width: '140px',
      render: (row) => row.employee.employeeId,
    },
    {
      key: 'name',
      header: 'Name',
      render: (row) => <EmployeeName employee={row.employee} />,
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.employee.department?.name ?? <Muted>—</Muted>,
    },
    {
      key: 'designation',
      header: 'Designation',
      render: (row) => row.employee.designation || <Muted>—</Muted>,
    },
    {
      key: 'status',
      header: 'Status',
      width: '200px',
      render: (row) =>
        row.attendance ? (
          <Pill tone={statusTone(row.attendance.status)}>{row.attendance.label}</Pill>
        ) : (
          <Muted>Not marked</Muted>
        ),
    },
    {
      key: 'checkIn',
      header: 'Check in',
      width: '100px',
      render: (row) => formatClock(row.attendance?.checkInAt),
    },
    {
      key: 'checkOut',
      header: 'Check out',
      width: '110px',
      render: (row) => formatClock(row.attendance?.checkOutAt),
    },
    {
      key: 'source',
      header: 'Source',
      width: '100px',
      render: (row) => sourceLabel(row.attendance?.source) || <Muted>—</Muted>,
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => (row.date ? `${row.employee.id}-${row.date}` : row.employee.id)}
      onRowClick={onSelect}
      emptyLabel={emptyLabel}
      minWidth="980px"
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
    />
  )
}
