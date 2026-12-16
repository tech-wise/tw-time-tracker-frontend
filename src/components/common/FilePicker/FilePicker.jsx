import { styled } from '@mui/material/styles'
import { useRef, useState } from 'react'
import { tokens } from '../../../theme'
import Button from '../Button'

const Row = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  minWidth: 0,
})

const Hidden = styled('input')({
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
})

const Name = styled('span')({
  minWidth: 0,
  overflow: 'hidden',
  color: tokens.textSecondary,
  fontSize: 13,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export default function FilePicker({ id, accept, onChange, disabled = false }) {
  const inputRef = useRef(null)
  const [fileName, setFileName] = useState('')

  function handleChange(event) {
    const file = event.target.files?.[0]
    onChange?.(event)
    setFileName(event.target.value ? file?.name ?? '' : '')
  }

  return (
    <Row>
      <Hidden ref={inputRef} id={id} type="file" accept={accept} disabled={disabled} onChange={handleChange} />
      <Button type="button" disabled={disabled} onClick={() => inputRef.current?.click()}>
        Choose file
      </Button>
      <Name>{fileName || 'No file chosen'}</Name>
    </Row>
  )
}
