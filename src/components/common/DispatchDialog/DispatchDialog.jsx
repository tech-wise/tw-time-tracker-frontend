import Portal from '@mui/material/Portal'
import { keyframes, styled } from '@mui/material/styles'
import Icon from '../Icon'
import { tokens } from '../../../theme'

const arrive = keyframes`
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
`

const tones = {
  success: { label: 'Success', icon: 'check', background: '#178a45' },
  error: { label: 'Error', icon: 'close', background: tokens.red },
  warning: { label: 'Warning', icon: 'alert', background: '#c2410c' },
  info: { label: 'Notice', icon: 'info', background: tokens.brandDeep },
}

const Viewport = styled('div')({
  position: 'fixed',
  top: 16,
  left: '50%',
  zIndex: 1600,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
  width: 'min(560px, calc(100% - 32px))',
  transform: 'translateX(-50%)',
  pointerEvents: 'none',
})

const Dialog = styled('div', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: 'fit-content',
  maxWidth: '100%',
  padding: '10px 10px 10px 14px',
  borderRadius: 14,
  color: '#fff',
  background: tones[tone]?.background ?? tones.info.background,
  pointerEvents: 'auto',
  boxShadow: '0 10px 28px rgba(10, 58, 114, 0.28)',
  animation: `${arrive} 0.22s ease`,
  '& p': { margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.35 },
}))

const Mark = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 22,
  height: 22,
  flex: 'none',
  border: '1.5px solid currentColor',
  borderRadius: '50%',
})

const Close = styled('button')({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  flex: 'none',
  marginLeft: 4,
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: 'inherit',
  '&:hover': { background: 'rgba(255, 255, 255, 0.16)' },
})

export default function DispatchDialog({ items, onDismiss }) {
  if (items.length === 0) return null

  return (
    <Portal>
    <Viewport aria-live="polite">
      {items.map((item) => {
        const tone = tones[item.type] ?? tones.info
        return (
          <Dialog
            key={item.id}
            tone={item.type}
            role={item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'}
          >
            <Mark aria-hidden="true">
              <Icon name={tone.icon} size={16} />
            </Mark>
            <p>{item.message}</p>
            <Close type="button" aria-label={`Dismiss ${tone.label.toLowerCase()}`} onClick={() => onDismiss(item.id)}>
              <Icon name="close" size={14} />
            </Close>
          </Dialog>
        )
      })}
    </Viewport>
    </Portal>
  )
}
