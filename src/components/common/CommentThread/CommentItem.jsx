import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'
import CommentAvatar from './CommentAvatar'
import CommentComposer from './CommentComposer'

const Item = styled('li')({
  display: 'grid',
  gridTemplateColumns: '32px minmax(0, 1fr)',
  gap: 10,
  padding: '12px 0',
  borderBottom: `1px solid ${tokens.line}`,
  '&:last-of-type': { borderBottom: 0, paddingBottom: 4 },
  '&:hover .comment-actions, &:focus-within .comment-actions': { opacity: 1 },
})

const Content = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  minWidth: 0,
})

const Meta = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'baseline',
  gap: '4px 8px',
})

const Author = styled('span')({
  color: tokens.text,
  fontSize: 13,
  fontWeight: 650,
})

const Stamp = styled('span')({
  color: tokens.textMuted,
  fontSize: 12,
})

const Body = styled('p')({
  margin: 0,
  color: tokens.text,
  fontSize: 13,
  lineHeight: 1.55,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
})

const Actions = styled('div')({
  display: 'flex',
  gap: 12,
  minHeight: 20,
  opacity: 0,
  transition: 'opacity 0.12s ease',
  '@media (hover: none)': { opacity: 1 },
})

const TextAction = styled('button', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  padding: 0,
  border: 0,
  background: 'transparent',
  color: tone === 'danger' ? tokens.redForeground : tokens.textSecondary,
  font: 'inherit',
  fontSize: 12,
  fontWeight: 650,
  lineHeight: 1.4,
  '&:hover': { color: tone === 'danger' ? tokens.redForeground : tokens.text },
  '&:disabled': { cursor: 'not-allowed', opacity: 0.6 },
}))

export default function CommentItem({
  author,
  timestamp,
  edited = false,
  body,
  canEdit = false,
  canDelete = false,
  editing = false,
  editValue = '',
  onEditChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  saving = false,
  deleting = false,
}) {
  const authorName = author?.name || [author?.firstName, author?.lastName].filter(Boolean).join(' ') || 'Unknown'

  return (
    <Item>
      <CommentAvatar author={author} />
      <Content>
        <Meta>
          <Author>{authorName}</Author>
          {timestamp ? <Stamp>{timestamp}</Stamp> : null}
          {edited ? <Stamp>Edited</Stamp> : null}
        </Meta>
        {editing ? (
          <CommentComposer
            id="edit-comment"
            value={editValue}
            onChange={onEditChange}
            onSubmit={onSaveEdit}
            onCancel={onCancelEdit}
            pending={saving}
            placeholder="Edit comment"
            submitLabel="Save"
            pendingLabel="Saving"
            alwaysShowActions
            autoFocus
            hideAvatar
          />
        ) : (
          <Body>{body}</Body>
        )}
        {(canEdit || canDelete) && !editing ? (
          <Actions className="comment-actions">
            {canEdit ? (
              <TextAction type="button" onClick={onStartEdit}>
                Edit
              </TextAction>
            ) : null}
            {canDelete ? (
              <TextAction type="button" tone="danger" onClick={onDelete} disabled={deleting}>
                {deleting ? 'Deleting' : 'Delete'}
              </TextAction>
            ) : null}
          </Actions>
        ) : null}
      </Content>
    </Item>
  )
}
