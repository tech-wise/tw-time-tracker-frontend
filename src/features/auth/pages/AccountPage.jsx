import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { useAuth } from '../hooks/useAuth'
import {
  fieldErrors,
  listTrustedDevices,
  replacePassword,
  revokeTrustedDevice,
} from '../services/authService'
import { validateNewPassword } from '../validations/resetPasswordSchema'
import styles from './AccountPage.module.css'

function formatWhen(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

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
    <section className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h2>{user?.mustChangePassword ? 'Choose a new password' : 'Update password'}</h2>
        <p>
          {user?.mustChangePassword
            ? 'This account needs a new password before the rest of Time Tracker opens.'
            : 'Replace the password for this signed-in account.'}
        </p>
        {notice ? <p className={styles.notice}>{notice}</p> : null}
        {errors.form ? <p className={styles.formError}>{errors.form}</p> : null}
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
            <button type="button" className={styles.toggle} onClick={() => setVisible((current) => ({ ...current, currentPassword: !current.currentPassword }))}>
              {visible.currentPassword ? 'Hide' : 'Show'}
            </button>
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
            <button type="button" className={styles.toggle} onClick={() => setVisible((current) => ({ ...current, password: !current.password }))}>
              {visible.password ? 'Hide' : 'Show'}
            </button>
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
      </form>

      {user?.mustChangePassword ? null : (
        <section className={styles.card}>
          <h2>Trusted devices</h2>
          <p>These browsers can sign in with the password and skip the email code. Signing out keeps this trust.</p>
          {devicesError ? <p className={styles.formError}>{devicesError}</p> : null}
          {devicesQuery.isSuccess && devices.length === 0 ? <p className={styles.empty}>No trusted devices yet.</p> : null}
          <ul className={styles.devices}>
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
          </ul>
        </section>
      )}
    </section>
  )
}
