import { styled } from '@mui/material/styles'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import { tokens } from '../../../theme'

const Card = styled('section')({
  position: 'relative',
  padding: 22,
  borderRadius: 20,
  background: tokens.brandSoft,
  border: '1px solid rgba(17, 24, 39, 0.04)',
})

const Copy = styled('div')({
  '& h2': { fontSize: 18, fontWeight: 650, letterSpacing: '-0.02em' },
  '& p': { marginTop: 4, color: tokens.textSecondary, fontSize: 13 },
})

const Inner = styled('div')({
  display: 'flex',
  gap: 14,
  maxWidth: 460,
  marginTop: 18,
  padding: 16,
  borderRadius: 16,
  background: '#fff',
  border: `1px solid ${tokens.border}`,
  '& h3': { fontSize: 14, fontWeight: 650 },
  '& p': { margin: '4px 0 12px', color: tokens.textSecondary, fontSize: 13 },
})

const IconMark = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 40,
  height: 40,
  flex: 'none',
  borderRadius: 12,
  background: '#fff',
  color: tokens.brand,
})

const Bolt = styled('span')({
  position: 'absolute',
  top: 28,
  right: 28,
  display: 'grid',
  placeItems: 'center',
  width: 42,
  height: 42,
  borderRadius: 14,
  background: tokens.brand,
  color: '#fff',
  '@media (max-width: 720px)': { position: 'static', marginTop: 16 },
})

export default function AiFeatureCard() {
  return (
    <Card>
      <Copy>
        <h2>Speed Up Your Data With AI Features</h2>
        <p>Add and boost your data requirement</p>
      </Copy>
      <Inner>
        <IconMark>
          <Icon name="user" size={18} />
        </IconMark>
        <div>
          <h3>Employee Activity</h3>
          <p>AI will manage your employee activity real-time automatically.</p>
          <Button variant="secondary" size="sm">
            Add Features
          </Button>
        </div>
      </Inner>
      <Bolt aria-hidden="true">
        <Icon name="bolt" size={18} />
      </Bolt>
    </Card>
  )
}
