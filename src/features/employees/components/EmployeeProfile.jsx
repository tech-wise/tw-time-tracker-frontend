import { styled } from '@mui/material/styles'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import { avatarTones, tokens } from '../../../theme'
import { statusLabels } from '../services/employeeService'

const badgeTones = {
  present: { background: tokens.brand, color: '#fff' },
  absent: { background: tokens.redSoft, color: tokens.redForeground },
  'day-off': { background: tokens.surfaceMuted, color: tokens.textSecondary },
}

const fields = [
  { label: 'Employee ID', key: 'id' },
  { label: 'Department', key: 'department' },
  { label: 'Email', key: 'email' },
  { label: 'Phone', key: 'phone' },
  { label: 'Hours per week', key: 'hoursPerWeek' },
  { label: 'Hours worked this week', key: 'hoursWorkedLong' },
  { label: 'Overtime this week', key: 'overtime' },
  { label: 'Negative hours this week', key: 'negativeHours', negative: true },
]

const Profile = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 22,
})

const PersonRow = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 16,
  '@media (max-width: 720px)': { flexDirection: 'column', alignItems: 'flex-start' },
})

const Person = styled('div')({
  display: 'flex',
  gap: 12,
  alignItems: 'center',
  '& p': { color: tokens.textSecondary, fontSize: 13 },
})

const Avatar = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 44,
  height: 44,
  flex: 'none',
  borderRadius: '50%',
  fontSize: 13,
  fontWeight: 700,
  ...(avatarTones[tone] || {}),
}))

const NameLine = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
  '& h3': { fontSize: 16, fontWeight: 650 },
})

const Badge = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 22,
  padding: '0 8px',
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 600,
  ...(badgeTones[tone] || {}),
}))

const Fields = styled('dl')({
  display: 'grid',
  gap: 10,
  margin: 0,
})

const Field = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'minmax(180px, 240px) 1fr',
  gap: 12,
  fontSize: 14,
  '& dt': { fontWeight: 650 },
  '& dd': { margin: 0 },
  '& dd::before': { content: '": "', color: tokens.textMuted },
  '@media (max-width: 720px)': { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' },
})

const Value = styled('dd', {
  shouldForwardProp: (prop) => prop !== 'negative',
})(({ negative }) => ({
  ...(negative ? { color: tokens.redForeground, fontWeight: 600 } : {}),
}))

export default function EmployeeProfile({ employee }) {
  return (
    <Profile>
      <PersonRow>
        <Person>
          <Avatar tone={employee.tone}>{employee.initials}</Avatar>
          <div>
            <NameLine>
              <h3>{employee.name}</h3>
              <Badge tone={employee.status}>
                {employee.status === 'present' ? <Icon name="check" size={12} /> : null}
                {statusLabels[employee.status]}
              </Badge>
            </NameLine>
            <p>{employee.title}</p>
          </div>
        </Person>
        <Button variant="secondary" size="sm" icon={<Icon name="edit" size={14} />}>
          Edit Employee
        </Button>
      </PersonRow>

      <Fields>
        {fields.map((field) => (
          <Field key={field.key}>
            <dt>{field.label}</dt>
            <Value negative={field.negative && employee[field.key] !== '—'}>{employee[field.key]}</Value>
          </Field>
        ))}
      </Fields>
    </Profile>
  )
}
