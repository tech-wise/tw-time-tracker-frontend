import { styled } from '@mui/material/styles'
import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import { attendanceTabs } from '../../../constants/dashboard'
import { avatarTones, tokens } from '../../../theme'

const Board = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Tabs = styled('div')({
  display: 'flex',
  gap: 22,
  overflow: 'auto',
  borderBottom: `1px solid ${tokens.line}`,
})

const Tab = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  height: 42,
  padding: '0 2px',
  border: 0,
  borderBottom: '2px solid transparent',
  background: 'transparent',
  color: tokens.textMuted,
  whiteSpace: 'nowrap',
  ...(active
    ? {
        color: tokens.brand,
        fontWeight: 650,
        borderBottomColor: tokens.brand,
        '& span': { background: tokens.brand, color: '#fff' },
      }
    : {}),
}))

const Count = styled('span')({
  minWidth: 28,
  height: 20,
  padding: '0 7px',
  borderRadius: 999,
  background: '#eceff3',
  color: '#6b7280',
  fontSize: 11,
  fontWeight: 650,
  display: 'grid',
  placeItems: 'center',
})

const Heading = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
})

const Person = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
})

const Avatar = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  borderRadius: '50%',
  fontSize: 10,
  fontWeight: 700,
  ...(avatarTones[tone] || {}),
}))

const columns = [
  {
    key: 'id',
    header: (
      <Heading>
        <Icon name="hash" size={13} />
        Employee ID
      </Heading>
    ),
    width: '180px',
    render: (employee) => employee.id,
  },
  {
    key: 'name',
    header: (
      <Heading>
        <Icon name="user" size={13} />
        Name
      </Heading>
    ),
    render: (employee) => (
      <Person>
        <Avatar tone={employee.tone}>{employee.initials}</Avatar>
        {employee.name}
      </Person>
    ),
  },
]

const emptyCopy = {
  absence: 'No absence rows in this static preview.',
  'day-off': 'No day-off requests in this static preview.',
}

export default function AttendanceBoard({ tab, onTabChange, employees, onSelect, selectedName }) {
  const rows = tab === 'attendance' ? employees : []
  const emptyLabel =
    tab === 'attendance' ? 'No employees match your search.' : emptyCopy[tab]

  return (
    <Board>
      <Tabs role="tablist" aria-label="Attendance views">
        {attendanceTabs.map((item) => {
          const selected = tab === item.id
          return (
            <Tab
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              active={selected}
              onClick={() => onTabChange(item.id)}
            >
              {item.label}
              {item.count ? <Count>{item.count}</Count> : null}
            </Tab>
          )
        })}
      </Tabs>

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(employee) => employee.name}
        onRowClick={tab === 'attendance' ? onSelect : undefined}
        selectedKey={selectedName}
        emptyLabel={emptyLabel}
      />
    </Board>
  )
}
