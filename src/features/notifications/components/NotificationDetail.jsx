import { styled } from '@mui/material/styles'
import Icon from '../../../components/common/Icon'
import { tokens } from '../../../theme'

const iconTones = {
  in: { background: tokens.brandSoft, color: tokens.brandForeground },
  out: { background: tokens.redSoft, color: tokens.redForeground },
  project: { background: tokens.infoSoft, color: tokens.infoForeground },
}

const fields = [
  { label: 'Employee', key: 'name' },
  { label: 'Type', key: 'label' },
  { label: 'When', key: 'when' },
  { label: 'Source', key: 'source' },
  { label: 'Status', key: 'status' },
]

const Detail = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 22,
})

const Summary = styled('div')({
  display: 'flex',
  gap: 12,
  alignItems: 'flex-start',
  '& p': { fontSize: 16, fontWeight: 650, lineHeight: 1.4 },
})

const Mark = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 36,
  height: 36,
  flex: 'none',
  borderRadius: 10,
  ...(iconTones[tone] || {}),
}))

const Fields = styled('dl')({
  display: 'grid',
  gap: 10,
  margin: 0,
})

const Field = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'minmax(140px, 180px) 1fr',
  gap: 12,
  fontSize: 14,
  '& dt': { fontWeight: 650 },
  '& dd': { margin: 0 },
  '& dd::before': { content: '": "', color: tokens.textMuted },
  '@media (max-width: 720px)': { display: 'flex', flexDirection: 'column', alignItems: 'flex-start' },
})

const Value = styled('dd', {
  shouldForwardProp: (prop) => prop !== 'unread',
})(({ unread }) => ({
  ...(unread ? { color: tokens.brandForeground, fontWeight: 650 } : {}),
}))

export default function NotificationDetail({ notification }) {
  const detail = {
    ...notification,
    when: `${notification.day} · ${notification.time}`,
    status: notification.unread ? 'Unread' : 'Read',
  }

  return (
    <Detail>
      <Summary>
        <Mark tone={notification.tone}>
          <Icon name={notification.icon} size={16} />
        </Mark>
        <p>{notification.message}</p>
      </Summary>

      <Fields>
        {fields.map((field) => (
          <Field key={field.key}>
            <dt>{field.label}</dt>
            <Value unread={field.key === 'status' && notification.unread}>{detail[field.key]}</Value>
          </Field>
        ))}
      </Fields>
    </Detail>
  )
}
