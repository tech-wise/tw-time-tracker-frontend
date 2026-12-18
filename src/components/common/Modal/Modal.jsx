import MuiModal from '@mui/material/Modal'
import { styled } from '@mui/material/styles'
import Icon from '../Icon'
import { tokens } from '../../../theme'

const Overlay = styled('div')({
  position: 'fixed',
  inset: 0,
  zIndex: 40,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
  padding: 18,
  background: 'rgba(17, 24, 39, 0.28)',
  outline: 'none',
  '@media (max-width: 720px)': { padding: 0 },
})

const Panel = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  width: 'min(760px, 100%)',
  maxHeight: '100%',
  minHeight: 0,
  overflow: 'hidden',
  background: tokens.surface,
  borderRadius: 22,
  boxShadow: tokens.shadowMd,
  '@media (max-width: 720px)': { width: '100%', borderRadius: 0 },
})

const Header = styled('header')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '22px 24px 8px',
  '& h2': { fontSize: 16, fontWeight: 650 },
})

const Close = styled('button')({
  display: 'grid',
  placeItems: 'center',
  width: 32,
  height: 32,
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: tokens.textSecondary,
  '&:hover': { background: tokens.hover, color: tokens.text },
})

const Body = styled('div')({
  flex: 1,
  minHeight: 0,
  overflow: 'auto',
  padding: '8px 24px 28px',
})

export default function Modal({ open, title, onClose, children }) {
  return (
    <MuiModal open={open} onClose={onClose} hideBackdrop>
      <Overlay onClick={onClose}>
        <Panel
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          onClick={(event) => event.stopPropagation()}
        >
          <Header>
            <h2 id="dialog-title">{title}</h2>
            <Close type="button" onClick={onClose} aria-label="Close">
              <Icon name="close" size={18} />
            </Close>
          </Header>
          <Body>{children}</Body>
        </Panel>
      </Overlay>
    </MuiModal>
  )
}
