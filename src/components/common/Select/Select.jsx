import { styled } from '@mui/material/styles'
import { useEffect, useId, useRef, useState } from 'react'
import Icon from '../Icon'
import { tokens } from '../../../theme'

const Field = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  minWidth: 0,
  '& > label': { fontSize: 13, fontWeight: 600, color: tokens.textSecondary, minHeight: 20 },
})

const ControlWrap = styled('div')({
  position: 'relative',
})

const Trigger = styled('button', {
  shouldForwardProp: (prop) => prop !== 'open' && prop !== 'plain',
})(({ open, plain, disabled }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  width: '100%',
  boxSizing: 'border-box',
  height: plain ? 22 : 42,
  minHeight: plain ? 22 : 42,
  margin: 0,
  padding: plain ? '0 16px 0 0' : '0 12px',
  border: plain ? 0 : `1px solid ${open ? tokens.brandForeground : tokens.border}`,
  borderRadius: plain ? 0 : 12,
  background: plain ? 'transparent' : disabled ? tokens.surfaceMuted : tokens.surface,
  color: plain ? 'rgba(255, 255, 255, 0.78)' : disabled ? tokens.textMuted : tokens.text,
  font: 'inherit',
  fontSize: plain ? 12 : 14,
  lineHeight: 1.2,
  textAlign: 'left',
  cursor: disabled ? 'not-allowed' : 'pointer',
  '& span': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: 'inherit',
  },
  '& svg': {
    flexShrink: 0,
    color: plain ? 'rgba(255, 255, 255, 0.78)' : tokens.textMuted,
  },
}))

const Panel = styled('div')({
  position: 'absolute',
  zIndex: 30,
  top: 'calc(100% + 4px)',
  left: 0,
  right: 'auto',
  minWidth: '100%',
  width: 'max-content',
  maxWidth: 'min(360px, 92vw)',
  maxHeight: 280,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
  padding: 6,
})

const Options = styled('div')({
  overflowY: 'auto',
  overflowX: 'hidden',
  maxHeight: 220,
  minHeight: 0,
})

const Option = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  width: '100%',
  margin: 0,
  padding: '8px 10px',
  border: 0,
  borderRadius: 8,
  background: active ? tokens.brandSoft : 'transparent',
  color: active ? tokens.brandForeground : tokens.text,
  font: 'inherit',
  fontSize: 13,
  fontWeight: active ? 650 : 500,
  textAlign: 'left',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  '&:hover': { background: tokens.brandSoft },
}))

const Footer = styled('p')({
  margin: 0,
  minHeight: 16,
  fontSize: 11,
  lineHeight: 1.3,
  color: tokens.textMuted,
})

const Empty = styled('p')({
  margin: 0,
  padding: '10px 12px',
  color: tokens.textSecondary,
  fontSize: 13,
})

export default function Select({
  id,
  label,
  value,
  onChange,
  options = [],
  variant = 'default',
  hint,
  compact = false,
  disabled = false,
  'aria-label': ariaLabel,
}) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const rootRef = useRef(null)
  const [open, setOpen] = useState(false)
  const plain = variant === 'plain'
  const selected = options.find((option) => option.value === value)
  const displayLabel = selected?.label ?? ''

  useEffect(() => {
    if (!open) return undefined
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function choose(next) {
    onChange(next)
    setOpen(false)
  }

  return (
    <Field ref={rootRef}>
      {label ? <label htmlFor={fieldId}>{label}</label> : compact || plain ? null : <label aria-hidden="true">&nbsp;</label>}
      <ControlWrap>
        <Trigger
          id={fieldId}
          type="button"
          open={open}
          plain={plain}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={label ? undefined : ariaLabel}
          onClick={() => {
            if (!disabled) setOpen((current) => !current)
          }}
        >
          <span>{displayLabel}</span>
          <Icon name="chevron-down" size={14} />
        </Trigger>
        {open ? (
          <Panel role="listbox" aria-labelledby={label ? fieldId : undefined}>
            <Options>
              {options.length === 0 ? <Empty>No options</Empty> : null}
              {options.map((option) => (
                <Option
                  key={option.value}
                  type="button"
                  role="option"
                  active={option.value === value}
                  aria-selected={option.value === value}
                  onClick={() => choose(option.value)}
                >
                  {option.label}
                </Option>
              ))}
            </Options>
          </Panel>
        ) : null}
      </ControlWrap>
      {!plain && hint ? <Footer>{hint}</Footer> : null}
    </Field>
  )
}
