import { styled } from '@mui/material/styles'
import Icon from '../Icon'
import Input from './Input.jsx'

const Root = styled(Input)({
  width: 280,
  maxWidth: '42vw',
  gap: 0,
  '& > div:first-of-type': {
    height: 34,
    minHeight: 34,
    maxHeight: 34,
    borderRadius: 10,
  },
  '& .MuiInputBase-input': {
    fontSize: 13,
  },
})

export default function PanelSearch({
  id,
  value,
  onChange,
  placeholder = 'Name, email, or employee ID',
  maxLength = 100,
  'aria-label': ariaLabel,
  ...props
}) {
  return (
    <Root
      id={id}
      name={props.name ?? 'search'}
      compact
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={maxLength}
      autoComplete="off"
      aria-label={ariaLabel ?? placeholder}
      icon={<Icon name="search" size={15} />}
      {...props}
    />
  )
}
