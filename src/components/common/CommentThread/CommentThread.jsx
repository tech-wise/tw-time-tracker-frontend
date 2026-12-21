import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Root = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
})

const Title = styled('h3')({
  margin: 0,
  fontSize: 14,
  fontWeight: 650,
  color: tokens.text,
})

const Hint = styled('p')({
  margin: 0,
  color: tokens.textMuted,
  fontSize: 13,
  lineHeight: 1.5,
})

const ErrorText = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 13,
})

const List = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

export default function CommentThread({
  title = 'Comments',
  hint,
  loading = false,
  loadingLabel = 'Loading comments.',
  error,
  formError,
  emptyLabel,
  composer = null,
  children,
}) {
  const items = Array.isArray(children) ? children.filter(Boolean) : children
  const hasItems = Array.isArray(items) ? items.length > 0 : Boolean(items)

  return (
    <Root>
      <Title>{title}</Title>
      {hint ? <Hint>{hint}</Hint> : null}
      {loading ? <Hint>{loadingLabel}</Hint> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
      {formError ? <ErrorText>{formError}</ErrorText> : null}
      {hasItems ? <List>{items}</List> : null}
      {!loading && !hasItems && emptyLabel ? <Hint>{emptyLabel}</Hint> : null}
      {composer}
    </Root>
  )
}
