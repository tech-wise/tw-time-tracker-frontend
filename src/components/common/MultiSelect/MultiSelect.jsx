import { styled } from '@mui/material/styles'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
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

const Trigger = styled('button')(({ open, disabled }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  width: '100%',
  boxSizing: 'border-box',
  height: 42,
  minHeight: 42,
  margin: 0,
  padding: '0 12px',
  border: `1px solid ${open ? tokens.brandForeground : tokens.border}`,
  borderRadius: 12,
  background: disabled ? tokens.surfaceMuted : tokens.surface,
  color: disabled ? tokens.textMuted : tokens.text,
  font: 'inherit',
  fontSize: 14,
  lineHeight: 1.2,
  textAlign: 'left',
  cursor: disabled ? 'not-allowed' : 'pointer',
  '& span': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: 'inherit',
  },
  '& svg': { flexShrink: 0, color: tokens.textMuted },
}))

const Panel = styled('div')({
  position: 'absolute',
  zIndex: 30,
  top: 'calc(100% + 4px)',
  left: 0,
  right: 0,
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

const PanelActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  padding: '4px 6px 8px',
  borderBottom: `1px solid ${tokens.border}`,
  marginBottom: 4,
  flex: 'none',
})

const Search = styled('div')({
  flex: 'none',
  padding: '0 4px 8px',
  borderBottom: `1px solid ${tokens.border}`,
  marginBottom: 4,
  '& input': {
    width: '100%',
    boxSizing: 'border-box',
    height: 34,
    margin: 0,
    padding: '0 10px',
    border: `1px solid ${tokens.border}`,
    borderRadius: 8,
    background: tokens.surface,
    font: 'inherit',
    fontSize: 13,
    color: tokens.text,
    outline: 'none',
    '&:focus': { borderColor: tokens.brand },
  },
})

const Options = styled('div')({
  overflowY: 'auto',
  overflowX: 'hidden',
  maxHeight: 180,
  minHeight: 0,
})

const TextButton = styled('button')({
  border: 0,
  background: 'transparent',
  color: tokens.brandForeground,
  font: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
  padding: '4px 6px',
  '&:disabled': { color: tokens.textMuted, cursor: 'not-allowed' },
})

const Option = styled('label')({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '8px 10px',
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 13,
  color: tokens.text,
  '&:hover': { background: tokens.brandSoft },
  '& input': { marginTop: 2 },
})

const Footer = styled('p', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  margin: 0,
  minHeight: 16,
  fontSize: 11,
  lineHeight: 1.3,
  color: tone === 'error' ? tokens.redForeground : tokens.textMuted,
}))

const Empty = styled('p')({
  margin: 0,
  padding: '10px 12px',
  color: tokens.textSecondary,
  fontSize: 13,
})

function summaryLabel(values, options, emptyLabel) {
  if (!values.length) return emptyLabel
  if (values.length === 1) {
    return options.find((option) => option.value === values[0])?.label ?? '1 selected'
  }
  return `${values.length} selected`
}

export default function MultiSelect({
  id,
  label,
  values = [],
  onChange,
  options = [],
  emptyLabel = 'All',
  hint,
  error,
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Search…',
}) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const rootRef = useRef(null)
  const searchRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const selected = useMemo(() => new Set(values), [values])

  const filteredOptions = useMemo(() => {
    if (!searchable) return options
    const needle = query.trim().toLowerCase()
    if (!needle) return options
    return options.filter((option) => String(option.label).toLowerCase().includes(needle))
  }, [options, query, searchable])

  function closeMenu() {
    setOpen(false)
    setQuery('')
  }

  useEffect(() => {
    if (!open) return undefined
    if (searchable) {
      requestAnimationFrame(() => searchRef.current?.focus())
    }
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) closeMenu()
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, searchable])

  function toggle(value) {
    const next = selected.has(value) ? values.filter((item) => item !== value) : [...values, value]
    onChange(next)
  }

  function clearAll() {
    onChange([])
  }

  return (
    <Field ref={rootRef}>
      {label ? <label htmlFor={fieldId}>{label}</label> : <label aria-hidden="true">&nbsp;</label>}
      <ControlWrap>
        <Trigger
          id={fieldId}
          type="button"
          open={open}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            if (disabled) return
            if (open) closeMenu()
            else setOpen(true)
          }}
        >
          <span>{summaryLabel(values, options, emptyLabel)}</span>
          <Icon name="chevron-down" size={14} />
        </Trigger>
        {open ? (
          <Panel role="listbox" aria-multiselectable="true">
            <PanelActions>
              <TextButton type="button" disabled={values.length === 0} onClick={clearAll}>
                Clear selection
              </TextButton>
            </PanelActions>
            {searchable ? (
              <Search>
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  autoComplete="off"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                />
              </Search>
            ) : null}
            <Options>
              {filteredOptions.length === 0 ? (
                <Empty>{options.length === 0 ? 'No options' : 'No matches'}</Empty>
              ) : null}
              {filteredOptions.map((option) => (
                <Option key={option.value}>
                  <input
                    type="checkbox"
                    checked={selected.has(option.value)}
                    onChange={() => toggle(option.value)}
                  />
                  <span>{option.label}</span>
                </Option>
              ))}
            </Options>
          </Panel>
        ) : null}
      </ControlWrap>
      {error || hint ? <Footer tone={error ? 'error' : 'hint'}>{error || hint}</Footer> : null}
    </Field>
  )
}
