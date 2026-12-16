import { styled } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import { fetchBlobUrl } from '../../../services/api/blob'
import { avatarTones, tokens } from '../../../theme'
import { employeeName } from '../labels'

const tones = Object.keys(avatarTones)

function toneFor(id = '') {
  let hash = 0
  for (const char of id) hash = (hash + char.charCodeAt(0) * 17) % tones.length
  return tones[hash] || 'blue'
}

function initialsFor(employee) {
  const initials = `${employee?.firstName?.[0] ?? ''}${employee?.lastName?.[0] ?? ''}`.toUpperCase()
  return initials || '—'
}

const Person = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minWidth: 0,
})

const Mark = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'size',
})(({ tone, size }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: '0 0 auto',
  width: size,
  height: size,
  borderRadius: '50%',
  overflow: 'hidden',
  fontSize: Math.max(10, Math.round(size * 0.34)),
  fontWeight: 700,
  letterSpacing: 0.2,
  ...(avatarTones[tone] || avatarTones.blue),
}))

const Photo = styled('img')({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
})

const Label = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

export function EmployeeAvatar({ employee, size = 28 }) {
  const [photo, setPhoto] = useState(null)

  useEffect(() => {
    if (!employee?.avatarUrl) return undefined
    let active = true
    let url = null
    fetchBlobUrl(employee.avatarUrl).then((next) => {
      if (!active) {
        if (next) URL.revokeObjectURL(next)
        return
      }
      url = next
      setPhoto(next)
    })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [employee?.avatarUrl, employee?.updatedAt])

  if (!employee) return null

  return (
    <Mark tone={toneFor(employee.id)} size={size}>
      {employee.avatarUrl && photo ? <Photo src={photo} alt="" /> : initialsFor(employee)}
    </Mark>
  )
}

export default function EmployeeName({ employee }) {
  return (
    <Person>
      <EmployeeAvatar employee={employee} />
      <Label>{employeeName(employee)}</Label>
    </Person>
  )
}
