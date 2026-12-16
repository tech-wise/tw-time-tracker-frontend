import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../hooks/useAuth'
import {
  fieldErrors,
  listTrustedDevices,
  replacePassword,
  revokeTrustedDevice,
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
      await passwordMutation.mutateAsync({ currentPassword: values.currentPassword, password: values.password })
      await refreshUser()
      setValues({ currentPassword: '', password: '', confirmPassword: '' })
      setNotice('Password updated.')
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
