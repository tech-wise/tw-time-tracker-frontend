import { styled } from '@mui/material/styles'
import Icon from '../Icon'
import { tokens } from '../../../theme'

const Field = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  minWidth: 0,
  '& label': { fontSize: 13, fontWeight: 600, color: '#374151', minHeight: 20 },
})

const Footer = styled('p')({
  margin: 0,
  minHeight: 16,
  fontSize: 11,
  lineHeight: 1.3,
  color: tokens.textMuted,
})

const Control = styled('div')({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  '& select': {
    width: '100%',
    boxSizing: 'border-box',
    appearance: 'none',
    border: '1px solid #e5e7eb',
    background: '#fff',
    borderRadius: 12,
    height: 42,
    minHeight: 42,
    padding: '0 32px 0 12px',
    font: 'inherit',
    fontSize: 14,
    lineHeight: 1.2,
  },
  '& svg': {
    position: 'absolute',
    right: 10,
    pointerEvents: 'none',
    color: tokens.textMuted,
  },
})

const Plain = styled(Field)({
  '& select': {
    border: 0,
    background: 'transparent',
    minHeight: 0,
    height: 22,
    padding: '0 16px 0 0',
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12,
  },
  '& svg': { right: 0, color: 'rgba(255, 255, 255, 0.78)' },
})

export default function Select({
  id,
  label,
  value,
  onChange,
  options,
  variant = 'default',
  hint,
  compact = false,
  'aria-label': ariaLabel,
}) {
  const Root = variant === 'plain' ? Plain : Field
  return (
    <Root>
      {label ? <label htmlFor={id}>{label}</label> : compact ? null : <label aria-hidden="true">&nbsp;</label>}
      <Control>
        <select
          id={id}
          value={value}
          aria-label={label ? undefined : ariaLabel}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size={14} />
      </Control>
      {variant === 'plain' || compact ? null : <Footer>{hint || '\u00A0'}</Footer>}
    </Root>
  )
}
