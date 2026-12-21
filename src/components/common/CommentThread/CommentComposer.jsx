import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { tokens } from '../../../theme'
import Button from '../Button'
import CommentAvatar from './CommentAvatar'

const Form = styled('form', {
  shouldForwardProp: (prop) => prop !== 'withAvatar',
})(({ withAvatar }) => ({
  display: 'grid',
  gridTemplateColumns: withAvatar ? '32px minmax(0, 1fr)' : 'minmax(0, 1fr)',
  gap: 10,
  alignItems: 'start',
}))

const Body = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  minWidth: 0,
})

const Field = styled('textarea')({
  width: '100%',
  minHeight: 40,
  maxHeight: 160,
  padding: '8px 0 6px',
  border: 0,
  borderBottom: `1px solid ${tokens.border}`,
  borderRadius: 0,
  background: 'transparent',
  resize: 'none',
  fieldSizing: 'content',
  font: 'inherit',
  fontSize: 13,
  lineHeight: 1.5,
  color: tokens.text,
  '&:focus': { outline: 'none', borderBottomColor: tokens.brand },
  '&::placeholder': { color: tokens.textMuted },
  '&:disabled': { color: tokens.textMuted },
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 8,
})

export default function CommentComposer({
  id,
  author,
  value,
  onChange,
  onSubmit,
  onCancel,
  pending = false,
  placeholder = 'Add a comment',
  submitLabel = 'Comment',
  pendingLabel = 'Adding',
  maxLength = 1000,
  alwaysShowActions = false,
  autoFocus = false,
  hideAvatar = false,
  disabled = false,
}) {
  const [focused, setFocused] = useState(autoFocus)
  const showActions = alwaysShowActions || focused || Boolean(value.trim())
  const canSubmit = Boolean(value.trim()) && !pending && !disabled

  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
  }

  return (
    <Form withAvatar={!hideAvatar} onSubmit={onSubmit} onFocus={() => setFocused(true)} onBlur={handleBlur}>
      {hideAvatar ? null : <CommentAvatar author={author} />}
      <Body>
        <Field
          id={id}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={placeholder}
          autoFocus={autoFocus}
          disabled={disabled || pending}
          onChange={onChange}
        />
        {showActions ? (
          <Actions>
            {onCancel ? (
              <Button type="button" size="sm" variant="ghost" onClick={onCancel} disabled={pending}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" size="sm" disabled={!canSubmit}>
              {pending ? pendingLabel : submitLabel}
            </Button>
          </Actions>
        ) : null}
      </Body>
    </Form>
  )
}
