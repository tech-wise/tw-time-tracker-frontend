import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Card = styled('article')({
  padding: '16px 18px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  boxShadow: tokens.shadowSm,
})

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

export default function StatCard({ label, value, hint, tone = 'default' }) {
  return (
    <Card>
      <Label>{label}</Label>
      <Value>{value}</Value>
      {hint ? <Hint tone={tone}>{hint}</Hint> : null}
    </Card>
  )
}
