import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { ApiError } from '../../../services/api/api-client'
import { fetchBlobUrl } from '../../../services/api/blob'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../hooks/useAuth'
import {
  deleteOwnAvatar,
  fieldErrors,
  getProfile,
  listTrustedDevices,
  replacePassword,
  revokeTrustedDevice,
  uploadOwnAvatar,
} from '../services/authService'
import { validateNewPassword } from '../validations/resetPasswordSchema'

function formatWhen(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

const Page = styled('section')({
  display: 'grid',
  gap: 18,
  maxWidth: 640,
})

const Card = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  padding: 20,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  background: '#fff',
  '& h2': { fontSize: 18, fontWeight: 650, letterSpacing: '-0.03em' },
  '& > p': { color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const Notice = styled('p')({
  color: tokens.brand,
  fontSize: 13,
  fontWeight: 600,
})

const FormError = styled('p')({
  color: tokens.red,
  fontSize: 13,
})

const Empty = styled('p')({
  color: tokens.textSecondary,
  fontSize: 13,
  lineHeight: 1.5,
})

const Toggle = styled('button')({
  border: 0,
  background: 'transparent',
  color: tokens.textSecondary,
  fontSize: 12,
  fontWeight: 600,
  padding: 0,
})

const Devices = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& li': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    background: tokens.brandSoft,
  },
  '& strong, & span': { display: 'block' },
  '& span': { marginTop: 2, color: tokens.textSecondary, fontSize: 12 },
  '& button': {
    border: 0,
    background: 'transparent',
    color: tokens.red,
    fontSize: 13,
    fontWeight: 650,
  },
})

export default function AccountPage() {
  const { user, refreshUser } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const [values, setValues] = useState({ currentPassword: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [visible, setVisible] = useState({ currentPassword: false, password: false })
  const devicesQuery = useQuery({
    queryKey: queryKeys.trustedDevices,
    queryFn: listTrustedDevices,
    enabled: Boolean(user) && !user.mustChangePassword,
  })
  const passwordMutation = useMutation({ mutationFn: replacePassword })
  const revokeMutation = useMutation({
    mutationFn: revokeTrustedDevice,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.trustedDevices }),
  })
  const devices = devicesQuery.data ?? []
  const devicesError = devicesQuery.error?.message || revokeMutation.error?.message || ''

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateNewPassword(values)
    if (!values.currentPassword) nextErrors.currentPassword = 'Current password is required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const result = await passwordMutation.mutateAsync({ currentPassword: values.currentPassword, password: values.password })
      await refreshUser()
      setValues({ currentPassword: '', password: '', confirmPassword: '' })
      setNotice(result.message || 'Password updated.')
      dispatch.success(result.message || 'Password updated.')
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setErrors({
        ...fields,
        currentPassword: fields.currentPassword,
        form: Object.keys(fields).length > 0 ? undefined : error.message || 'Could not update the password',
      })
    }
  }

  function handleRevoke(id) {
    revokeMutation.reset()
    revokeMutation.mutate(id)
  }

  return (
    <Page>
      {user?.mustChangePassword ? null : <ProfileCard />}
      <Card as="form" onSubmit={handleSubmit} noValidate>
        <h2>{user?.mustChangePassword ? 'Choose a new password' : 'Update password'}</h2>
        <p>
          {user?.mustChangePassword
            ? 'This account needs a new password before the rest of Time Tracker opens.'
            : 'Replace the password for this signed-in account.'}
        </p>
        {notice ? <Notice>{notice}</Notice> : null}
        {errors.form ? <FormError>{errors.form}</FormError> : null}
        <Input
          id="current-password"
          name="currentPassword"
          type={visible.currentPassword ? 'text' : 'password'}
          label="Current password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          icon={<Icon name="lock" size={16} />}
          trailing={
            <Toggle type="button" onClick={() => setVisible((current) => ({ ...current, currentPassword: !current.currentPassword }))}>
              {visible.currentPassword ? 'Hide' : 'Show'}
            </Toggle>
          }
        />
        <Input
          id="account-password"
          name="password"
          type={visible.password ? 'text' : 'password'}
          label="New password"
          placeholder="At least 12 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          icon={<Icon name="lock" size={16} />}
          trailing={
            <Toggle type="button" onClick={() => setVisible((current) => ({ ...current, password: !current.password }))}>
              {visible.password ? 'Hide' : 'Show'}
            </Toggle>
          }
        />
        <Input
          id="account-confirm"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          icon={<Icon name="lock" size={16} />}
        />
        <Button type="submit" disabled={passwordMutation.isPending}>
          {passwordMutation.isPending ? 'Updating' : 'Update password'}
        </Button>
      </Card>

      {user?.mustChangePassword ? null : (
        <Card>
          <h2>Trusted devices</h2>
          <p>These browsers can sign in with the password and skip the email code. Signing out keeps this trust.</p>
          {devicesError ? <FormError>{devicesError}</FormError> : null}
          {devicesQuery.isSuccess && devices.length === 0 ? <Empty>No trusted devices yet.</Empty> : null}
          <Devices>
            {devices.map((device) => (
              <li key={device.id}>
                <div>
                  <strong>{device.label || 'Trusted browser'}</strong>
                  <span>Last used {formatWhen(device.lastSeenAt)} · expires {formatWhen(device.expiresAt)}</span>
                </div>
                <button type="button" onClick={() => handleRevoke(device.id)}>
                  Remove
                </button>
              </li>
            ))}
          </Devices>
        </Card>
      )}
    </Page>
  )
}

const Portrait = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
})

const Photo = styled('img')({
  width: 64,
  height: 64,
  borderRadius: 16,
  objectFit: 'cover',
  background: tokens.brandSoft,
})

const Fallback = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 64,
  height: 64,
  borderRadius: 16,
  background: tokens.brandSoft,
  color: tokens.brand,
  fontWeight: 700,
})

const FileRow = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
  '& input': { font: 'inherit', fontSize: 13 },
})

function ProfileCard() {
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: getProfile })
  const profile = profileQuery.data
  const [avatar, setAvatar] = useState(null)
  const [error, setError] = useState('')
  const uploadMutation = useMutation({ mutationFn: uploadOwnAvatar })
  const deleteMutation = useMutation({ mutationFn: deleteOwnAvatar })

  useEffect(() => {
    if (!profile?.avatarUrl) return undefined
    let active = true
    let url = null
    fetchBlobUrl(profile.avatarUrl).then((next) => {
      if (!active) {
        if (next) URL.revokeObjectURL(next)
        return
      }
      url = next
      setAvatar(next)
    })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [profile?.avatarUrl, profile?.updatedAt])

  async function refresh(message) {
    await queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    if (message) dispatch.success(message)
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError('Use a JPEG, PNG, or WebP image up to 2MB')
      return
    }
    try {
      const result = await uploadMutation.mutateAsync(file)
      await refresh(result.message || 'Updated successfully.')
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setError(fields.avatar || caught.message || 'Could not update the avatar')
    }
  }

  async function handleRemove() {
    setError('')
    try {
      const result = await deleteMutation.mutateAsync()
      await refresh(result.message || 'Deletion successful.')
    } catch (caught) {
      setError(caught.message || 'Could not remove the avatar')
    }
  }

  const initials = `${profile?.firstName?.[0] ?? ''}${profile?.lastName?.[0] ?? ''}`.toUpperCase() || 'TW'

  return (
    <Card>
      <h2>Profile</h2>
      {profileQuery.isPending ? <Empty>Loading profile.</Empty> : null}
      {profileQuery.isError ? <FormError>{profileQuery.error.message || 'Could not load the profile'}</FormError> : null}
      {profile ? (
        <>
          <Portrait>
            {profile.avatarUrl && avatar ? <Photo src={avatar} alt="" /> : <Fallback>{initials}</Fallback>}
            <div>
              <strong>
                {profile.firstName} {profile.lastName}
              </strong>
              <Empty>
                {profile.employeeId}
                {profile.designation ? ` · ${profile.designation}` : ''}
                {profile.department?.name ? ` · ${profile.department.name}` : ''}
              </Empty>
              <Empty>{profile.email}</Empty>
            </div>
          </Portrait>
          {error ? <FormError>{error}</FormError> : null}
          <FileRow>
            <input id="own-avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
            {profile.avatarUrl ? (
              <Button type="button" variant="secondary" onClick={handleRemove} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Removing' : 'Remove photo'}
              </Button>
            ) : null}
          </FileRow>
        </>
      ) : null}
    </Card>
  )
}
