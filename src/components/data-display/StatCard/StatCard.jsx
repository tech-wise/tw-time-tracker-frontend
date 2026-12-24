import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Card = styled('article', {
  shouldForwardProp: (prop) => prop !== 'clickable',
})(({ clickable }) => ({
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  width: '100%',
  minWidth: 0,
  minHeight: 92,
  height: '100%',
  padding: '12px 14px 10px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
  ...(clickable
    ? {
        cursor: 'pointer',
        transition: 'border-color 120ms ease, box-shadow 120ms ease',
        '&:hover': {
          borderColor: tokens.brandBright,
          boxShadow: tokens.shadowMd,
        },
        '&:focus-visible': {
          outline: `2px solid ${tokens.brand}`,
          outlineOffset: 2,
        },
      }
    : {}),
}))

const Label = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 12,
  fontWeight: 500,
})

const Value = styled('p')({
  margin: '4px 0 0',
  fontSize: 24,
  fontWeight: 650,
  letterSpacing: '-0.04em',
  lineHeight: 1.1,
})

const Hint = styled('p', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone = 'default' }) => ({
  margin: '4px 0 0',
  fontSize: 11,
  color:
    tone === 'positive'
      ? tokens.brandForeground
      : tone === 'negative'
        ? tokens.redForeground
        : tone === 'warning'
          ? '#d97706'
          : tokens.textMuted,
}))

const Delta = styled('p', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone = 'default' }) => ({
  margin: '2px 0 0',
  fontSize: 11,
  fontWeight: 650,
  color: tone === 'positive' ? tokens.brandForeground : tone === 'negative' ? tokens.redForeground : tokens.textMuted,
}))

const Body = styled('div')({
  minWidth: 0,
  flex: 1,
})

const IconWrap = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone = 'default' }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  color:
    tone === 'positive'
      ? tokens.brandForeground
      : tone === 'negative'
        ? tokens.redForeground
        : tone === 'warning'
          ? '#d97706'
          : tokens.brandForeground,
  opacity: 0.78,
  '& svg': { fontSize: 34 },
}))

function formatDelta(delta) {
  if (delta == null || Number.isNaN(delta)) return null
  if (delta === 0) return 'Same as last period'
  const amount = Math.abs(Math.round(delta))
  if (delta > 0) return `${amount} more than last period`
  return `${amount} fewer than last period`
}

function deltaTone(delta, invert = false) {
  if (delta == null || delta === 0) return 'default'
  const upIsGood = !invert
  if (delta > 0) return upIsGood ? 'positive' : 'negative'
  return upIsGood ? 'negative' : 'positive'
}

export default function StatCard({ label, value, hint, delta, invertDelta = false, tone = 'default', onClick, icon }) {
  const clickable = typeof onClick === 'function'
  const deltaLabel = formatDelta(delta)
  return (
    <Card
      clickable={clickable}
      onClick={clickable ? onClick : undefined}
      onKeyDown={
        clickable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      <Body>
        <Label>{label}</Label>
        <Value>{value}</Value>
        {deltaLabel ? <Delta tone={deltaTone(delta, invertDelta)}>{deltaLabel}</Delta> : null}
        {hint ? <Hint tone={tone}>{hint}</Hint> : null}
      </Body>
      {icon ? (
        <IconWrap tone={tone} aria-hidden="true">
          {icon}
        </IconWrap>
      ) : null}
    </Card>
  )
}
