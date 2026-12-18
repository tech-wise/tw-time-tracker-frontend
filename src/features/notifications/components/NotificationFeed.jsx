import { styled } from '@mui/material/styles'
import Icon from '../../../components/common/Icon'
import { tokens } from '../../../theme'
import { groupNotifications } from '../services/notificationService'

const iconTones = {
  in: { background: tokens.brandSoft, color: tokens.brandForeground },
  out: { background: tokens.redSoft, color: tokens.redForeground },
  project: { background: tokens.infoSoft, color: tokens.infoForeground },
}

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'check-in', label: 'Check-in' },
  { id: 'check-out', label: 'Check-out' },
  { id: 'project', label: 'Updates' },
]

const Board = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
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

const Empty = styled('p')({
  padding: '28px 16px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  color: tokens.textSecondary,
  textAlign: 'center',
})

const Group = styled('div')({
  padding: '16px 18px 8px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  '& h2': { marginBottom: 12, fontSize: 14, fontWeight: 650 },
  '& ol': {
    position: 'relative',
    display: 'grid',
    margin: 0,
    padding: 0,
    listStyle: 'none',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 16,
      bottom: 16,
      left: 21,
      borderLeft: `1px dashed ${tokens.border}`,
    },
  },
})

const Item = styled('button', {
  shouldForwardProp: (prop) => prop !== 'selected',
})(({ selected }) => ({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '28px minmax(0, 1fr) auto',
  gap: 12,
  alignItems: 'center',
  width: '100%',
  padding: '10px 8px',
  border: 0,
  borderRadius: 12,
  background: selected ? tokens.hover : 'transparent',
  textAlign: 'left',
  '&:hover': { background: tokens.hover },
}))

const Mark = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  borderRadius: 8,
  zIndex: 1,
  ...(iconTones[tone] || {}),
}))

const Copy = styled('span')({
  '& .message': { display: 'block', color: tokens.text, fontSize: 14 },
  '& .time': { display: 'block', color: tokens.textSecondary, fontSize: 12 },
})

const Unread = styled('span')({
  height: 22,
  padding: '0 8px',
  borderRadius: 999,
  background: tokens.brand,
  color: '#fff',
  fontSize: 11,
  fontWeight: 650,
  lineHeight: '22px',
})

export default function NotificationFeed({ notifications, counts, tab, onTabChange, onSelect, selectedId }) {
  const groups = groupNotifications(notifications)

  return (
    <Board>
      <Tabs role="tablist" aria-label="Notification views">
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

      {groups.length === 0 ? (
        <Empty>No notifications match this view.</Empty>
      ) : (
        groups.map((group) => (
          <Group key={group.day}>
            <h2>{group.day}</h2>
            <ol>
              {group.items.map((item) => (
                <li key={item.id}>
                  <Item type="button" selected={selectedId === item.id} onClick={() => onSelect(item)}>
                    <Mark tone={item.tone}>
                      <Icon name={item.icon} size={14} />
                    </Mark>
                    <Copy>
                      <span className="message">{item.message}</span>
                      <span className="time">{item.time}</span>
                    </Copy>
                    {item.unread ? <Unread>Unread</Unread> : null}
                  </Item>
                </li>
              ))}
            </ol>
          </Group>
        ))
      )}
    </Board>
  )
}
