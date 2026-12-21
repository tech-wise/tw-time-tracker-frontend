import { styled } from '@mui/material/styles'
import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import { avatarTones, tokens } from '../../../theme'
import { statusLabels } from '../services/employeeService'

const statusTones = {
  present: { background: tokens.brandSoft, color: tokens.brandForeground },
  absent: { background: tokens.redSoft, color: tokens.redForeground },
  'day-off': { background: tokens.surfaceMuted, color: tokens.textSecondary },
}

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
        color: tokens.brandForeground,
        fontWeight: 650,
        borderBottomColor: tokens.brand,
        '& span': { background: tokens.brand, color: '#fff' },
      }
    : {}),
}))

const Count = styled('span')({
  minWidth: 22,
  height: 20,
  padding: '0 7px',
  borderRadius: 999,
  background: tokens.surfaceMuted,
  color: tokens.textMuted,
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
  gap: 10,
})

const Avatar = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 32,
  height: 32,
  flex: 'none',
  borderRadius: '50%',
  fontSize: 11,
  fontWeight: 700,
  ...(avatarTones[tone] || {}),
}))

const Name = styled('span')({
  display: 'block',
  color: tokens.text,
  fontWeight: 600,
  whiteSpace: 'nowrap',
})

const Title = styled('span')({
  display: 'block',
  color: tokens.textSecondary,
  fontSize: 12,
  whiteSpace: 'nowrap',
})

const Status = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  height: 24,
  padding: '0 8px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 650,
  whiteSpace: 'nowrap',
  ...(statusTones[tone] || {}),
}))

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'present', label: 'Present' },
  { id: 'absent', label: 'Absent' },
  { id: 'day-off', label: 'Day off' },
]

const columns = [
  {
    key: 'id',
    header: (
      <Heading>
        <Icon name="hash" size={13} />
        Employee ID
      </Heading>
    ),
    width: '140px',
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
        <span>
          <Name>{employee.name}</Name>
          <Title>{employee.title}</Title>
        </span>
      </Person>
    ),
  },
  { key: 'department', header: 'Department', render: (employee) => employee.department },
  { key: 'email', header: 'Email', render: (employee) => employee.email },
  {
    key: 'status',
    header: 'Status',
    render: (employee) => <Status tone={employee.status}>{statusLabels[employee.status]}</Status>,
  },
  { key: 'hours', header: 'Hours this week', sortValue: (employee) => employee.hoursWorked, render: (employee) => employee.hoursWorked },
]

export default function EmployeeDirectory({
  employees,
  counts,
  tab,
  onTabChange,
  onSelect,
  selectedName,
}) {
  return (
    <Board>
      <Tabs role="tablist" aria-label="Employee status">
        {tabs.map((item) => {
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
              <Count>{counts[item.id]}</Count>
            </Tab>
          )
        })}
      </Tabs>

      <DataTable
        columns={columns}
        rows={employees}
        getRowKey={(employee) => employee.name}
        onRowClick={onSelect}
        selectedKey={selectedName}
        emptyLabel="No employees match this view."
        minWidth="1080px"
      />
    </Board>
  )
}
