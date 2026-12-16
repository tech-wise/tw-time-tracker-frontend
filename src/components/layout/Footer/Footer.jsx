import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Root = styled('footer')({
  padding: '16px 0 0',
  color: tokens.textMuted,
  fontSize: 12,
})

export default function Footer() {
  return (
    <Root>
      <p>TW Time Tracker</p>
    </Root>
  )
}
