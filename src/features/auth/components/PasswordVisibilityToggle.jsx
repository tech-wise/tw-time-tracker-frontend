import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Toggle = styled('button')({
  display: 'inline-grid',
  placeItems: 'center',
  width: 32,
  height: 32,
  padding: 0,
  border: 0,
  background: 'transparent',
  color: tokens.textSecondary,
  cursor: 'pointer',
})

export default function PasswordVisibilityToggle({ visible, label, onClick }) {
  const Icon = visible ? VisibilityOff : Visibility

  return (
    <Toggle type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label}`} onClick={onClick}>
      <Icon fontSize="small" aria-hidden="true" />
    </Toggle>
  )
}
