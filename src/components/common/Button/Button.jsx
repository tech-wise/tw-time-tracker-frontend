import MuiButton from '@mui/material/Button'
import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Root = styled(MuiButton, {
  shouldForwardProp: (prop) => prop !== 'appVariant' && prop !== 'appSize' && prop !== 'onDark',
})(({ appVariant = 'primary', appSize = 'md', fullWidth, onDark }) => ({
  '&.MuiButton-root': {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: appVariant === 'danger' ? 'flex-start' : 'center',
    gap: 8,
    minWidth: 0,
    border: '1px solid transparent',
    borderRadius: 10,
    fontWeight: 600,
    lineHeight: 1,
    textTransform: 'none',
    boxShadow: 'none',
    transition: 'background 0.15s ease, border-color 0.15s ease, color 0.15s ease',
    ...(fullWidth ? { width: '100%' } : { width: 'auto' }),
    ...(appSize === 'sm'
      ? { height: 34, padding: '0 12px', fontSize: 13 }
      : { height: 42, padding: '0 16px', fontSize: 14 }),
    ...(appVariant === 'primary' && {
      background: tokens.brand,
      color: '#fff',
      '&:hover': { background: tokens.brandDeep, boxShadow: 'none' },
    }),
    ...(appVariant === 'secondary' && {
      background: '#fff',
      color: tokens.text,
      borderColor: tokens.border,
      '&:hover': { background: '#f9fafb', boxShadow: 'none' },
    }),
    ...(appVariant === 'ghost' && {
      background: 'transparent',
      color: '#374151',
      '&:hover': { background: 'rgba(17, 24, 39, 0.05)' },
    }),
    ...(appVariant === 'danger' && {
      background: 'transparent',
      color: tokens.red,
      '&:hover': { background: '#fef2f2' },
    }),
    ...(onDark && {
      width: '100%',
      color: '#fecdd3',
      justifyContent: 'flex-start',
      '&:hover': { background: 'rgba(255, 255, 255, 0.12)' },
    }),
    '&.Mui-disabled': { cursor: 'not-allowed', opacity: 0.6 },
  },
}))

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon = null,
  onDark = false,
  children,
  ...props
}) {
  return (
    <Root type={type} appVariant={variant} appSize={size} fullWidth={fullWidth} onDark={onDark} {...props}>
      {icon}
      {children}
    </Root>
  )
}
