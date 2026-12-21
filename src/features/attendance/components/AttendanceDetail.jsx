import { styled } from '@mui/material/styles'
import Button from '../../../components/common/Button'
import DataTable from '../../../components/data-display/DataTable'
import Icon from '../../../components/common/Icon'
import { avatarTones, tokens } from '../../../theme'

const pillTones = {
  in: { background: tokens.brandSoft, color: tokens.brandForeground },
  out: { background: tokens.redSoft, color: tokens.redForeground },
  weekend: { background: tokens.surfaceMuted, color: tokens.textMuted, fontWeight: 600 },
  project: { background: tokens.infoSoft, color: tokens.infoForeground },
}

const hourRows = [
  { label: 'Hours per week', key: 'hoursPerWeek' },
  { label: 'Your hours worked this week', key: 'hoursWorked' },
  { label: 'Overtime this week', key: 'overtime' },
  { label: 'Negative hours this week', key: 'negativeHours', negative: true },
]

const Detail = styled('div')({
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

const Status = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 22,
  padding: '0 8px',
  borderRadius: 999,
  background: tokens.brand,
  color: '#fff',
  fontSize: 11,
  fontWeight: 600,
})

const Hours = styled('dl')({
  display: 'grid',
  gap: 10,
  margin: 0,
})

const Hour = styled('div')({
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

const WeekBar = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  '& h3': { fontSize: 16, fontWeight: 650 },
  '@media (max-width: 720px)': { flexDirection: 'column', alignItems: 'flex-start' },
})

const Range = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  color: tokens.text,
  fontSize: 13,
  fontWeight: 600,
  '& button': {
    display: 'grid',
    placeItems: 'center',
    width: 28,
    height: 28,
    border: 0,
    borderRadius: 8,
    background: 'transparent',
    color: tokens.textSecondary,
    '&:hover': { background: tokens.hover },
  },
})

const Clocks = styled('span')({
  display: 'inline-flex',
  gap: 6,
  flexWrap: 'wrap',
})

const Pill = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 24,
  padding: '0 8px',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 650,
  whiteSpace: 'nowrap',
  ...(pillTones[tone] || {}),
}))

const Activity = styled('section')({
  '& h3': { marginBottom: 14, fontSize: 16, fontWeight: 650 },
  '& ol': {
    position: 'relative',
    display: 'grid',
    gap: 16,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 8,
      bottom: 8,
      left: 13,
      borderLeft: '1px dashed #e5e7eb',
    },
  },
  '& li': {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '28px 1fr',
    gap: 12,
    alignItems: 'flex-start',
  },
})

const ActivityIcon = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  borderRadius: 8,
  zIndex: 1,
  ...(pillTones[tone] || {}),
}))

const ActivityText = styled('span')({
  display: 'block',
  fontSize: 14,
})

const ActivityTime = styled('span')({
  display: 'block',
  color: tokens.textSecondary,
  fontSize: 13,
})

function ClockedHours({ day }) {
  if (day.weekend) {
    return <Pill tone="weekend">Weekend</Pill>
  }

  return (
    <Clocks>
      <Pill tone="in">
        <Icon name="arrow-in" size={12} />
        {day.clockIn}
      </Pill>
      <Pill tone="out">
        <Icon name="arrow-out" size={12} />
        {day.clockOut}
      </Pill>
    </Clocks>
  )
}

const dayColumns = [
  { key: 'date', header: 'Date', width: '22%' },
  {
    key: 'clocked',
    header: 'Clocked hours',
    sortValue: (day) => day.clockIn || '',
    render: (day) => <ClockedHours day={day} />,
  },
  { key: 'negative', header: 'Negative hours', render: () => '---' },
  { key: 'overtime', header: 'Overtime', render: () => '---' },
  { key: 'total', header: 'Total hours worked', render: () => '---' },
]

export default function AttendanceDetail({ detail }) {
  const { employee } = detail

  return (
    <Detail>
      <PersonRow>
        <Person>
          <Avatar tone={employee.tone}>{employee.initials}</Avatar>
          <div>
            <NameLine>
              <h3>{employee.name}</h3>
              <Status>
                <Icon name="check" size={12} />
                {detail.status}
              </Status>
            </NameLine>
            <p>{employee.role}</p>
          </div>
        </Person>
        <Button variant="secondary" size="sm" icon={<Icon name="edit" size={14} />}>
          Edit Employee
        </Button>
      </PersonRow>

      <Hours>
        {hourRows.map((row) => (
          <Hour key={row.key}>
            <dt>{row.label}</dt>
            <Value negative={row.negative}>{detail[row.key]}</Value>
          </Hour>
        ))}
      </Hours>

      <WeekBar>
        <h3>{detail.weekLabel}</h3>
        <Range>
          <button type="button" aria-label="Previous week">
            <Icon name="chevron-left" size={16} />
          </button>
          <span>{detail.rangeLabel}</span>
          <button type="button" aria-label="Next week">
            <Icon name="chevron-right" size={16} />
          </button>
          <button type="button" aria-label="Filter week">
            <Icon name="filter" size={16} />
          </button>
          <button type="button" aria-label="Download week">
            <Icon name="download" size={16} />
          </button>
        </Range>
      </WeekBar>

      <DataTable columns={dayColumns} rows={detail.days} getRowKey={(day) => day.id} dense />

      <Activity>
        <h3>Today&apos;s Activity</h3>
        <ol>
          {detail.activities.map((activity) => (
            <li key={activity.id}>
              <ActivityIcon tone={activity.tone}>
                <Icon name={activity.icon} size={14} />
              </ActivityIcon>
              <span>
                <ActivityText>{activity.text}</ActivityText>
                <ActivityTime>{activity.time}</ActivityTime>
              </span>
            </li>
          ))}
        </ol>
      </Activity>
    </Detail>
  )
}
