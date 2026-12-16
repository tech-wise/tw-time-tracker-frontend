import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Card = styled('article', {
  shouldForwardProp: (prop) => prop !== 'clickable',
})(({ clickable }) => ({
  padding: '16px 18px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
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
  color: tokens.textSecondary,
  fontSize: 13,
  fontWeight: 500,
})

const Value = styled('p')({
  marginTop: 6,
  fontSize: 28,
  fontWeight: 650,
  letterSpacing: '-0.04em',
  lineHeight: 1.1,
})

const Hint = styled('p', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone = 'default' }) => ({
  marginTop: 6,
  fontSize: 12,
  color: tone === 'positive' ? tokens.brand : tone === 'negative' ? tokens.red : tone === 'warning' ? '#d97706' : tokens.textMuted,
}))

export default function StatCard({ label, value, hint, tone = 'default', onClick }) {
  const clickable = typeof onClick === 'function'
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
      <Label>{label}</Label>
      <Value>{value}</Value>
      {hint ? <Hint tone={tone}>{hint}</Hint> : null}
    </Card>
  )
}
