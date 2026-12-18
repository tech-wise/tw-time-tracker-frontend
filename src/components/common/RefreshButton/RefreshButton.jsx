import { keyframes, styled } from '@mui/material/styles'
import { tokens } from '../../../theme'
import Icon from '../Icon'

const spin = keyframes({
  to: { transform: 'rotate(360deg)' },
})

const Root = styled('button', {
  shouldForwardProp: (prop) => prop !== 'spinning',
})(({ spinning }) => ({
  display: 'inline-grid',
  placeItems: 'center',
  width: 34,
  height: 34,
  margin: 0,
  padding: 0,
  border: `1px solid ${tokens.border}`,
  borderRadius: 10,
  background: tokens.surface,
  color: tokens.brandForeground,
  cursor: 'pointer',
  flexShrink: 0,
  transition: 'background 0.15s ease, border-color 0.15s ease, color 0.15s ease',
  '&:hover:not(:disabled)': {
    background: tokens.brandSoft,
    borderColor: tokens.brandBright,
  },
  '&:focus-visible': {
    outline: `2px solid ${tokens.brand}`,
    outlineOffset: 2,
  },
  '&:disabled': {
    cursor: 'not-allowed',
    opacity: 0.6,
  },
  '& svg': spinning
    ? {
        animation: `${spin} 0.8s linear infinite`,
      }
    : undefined,
}))

export const ToolbarActions = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flexShrink: 0,
})

export default function RefreshButton({ onClick, fetching = false, disabled = false, label = 'Refresh list' }) {
  return (
    <Root
      type="button"
      spinning={fetching}
      onClick={onClick}
      disabled={disabled || fetching}
      aria-label={label}
      title={label}
    >
      <Icon name="refresh" size={16} />
    </Root>
  )
}
