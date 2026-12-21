import { styled } from '@mui/material/styles'
import { EmployeeAvatar } from '../../../features/employees/components/EmployeeName'
import { avatarTones } from '../../../theme'

const tones = Object.keys(avatarTones)

function toneFor(id = '') {
  let hash = 0
  for (const char of String(id)) hash = (hash + char.charCodeAt(0) * 17) % tones.length
  return tones[hash] || 'blue'
}

function initialsFromName(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function personFromAuthor(author) {
  if (!author) return null
  if (author.firstName || author.lastName || author.avatarUrl) {
    return {
      id: author.id || author.name || 'unknown',
      firstName: author.firstName,
      lastName: author.lastName,
      avatarUrl: author.avatarUrl,
      updatedAt: author.updatedAt,
    }
  }
  const name = author.name?.trim() ?? ''
  if (!name && !author.id) return null
  const parts = name.split(/\s+/).filter(Boolean)
  return {
    id: author.id || name || 'unknown',
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
    avatarUrl: author.avatarUrl,
    updatedAt: author.updatedAt,
  }
}

const Fallback = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'size',
})(({ tone, size }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: '0 0 auto',
  width: size,
  height: size,
  borderRadius: '50%',
  fontSize: Math.max(10, Math.round(size * 0.34)),
  fontWeight: 700,
  letterSpacing: 0.2,
  ...(avatarTones[tone] || avatarTones.blue),
}))

export default function CommentAvatar({ author, size = 32 }) {
  const person = personFromAuthor(author)
  if (person && (person.firstName || person.lastName || person.avatarUrl)) {
    return <EmployeeAvatar employee={person} size={size} />
  }

  const label = author?.name || ''
  return (
    <Fallback tone={toneFor(author?.id || label)} size={size} aria-hidden="true">
      {initialsFromName(label)}
    </Fallback>
  )
}
