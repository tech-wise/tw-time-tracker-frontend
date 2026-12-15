import { useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { useResetPassword } from '../hooks/useResetPassword'
import styles from './PasswordForm.module.css'

export default function ResetPasswordForm({ email }) {
  const { values, errors, handleChange, handleSubmit, handleBack } = useResetPassword()
  const [visible, setVisible] = useState({ password: false, confirmPassword: false })

  function toggle(name) {
    setVisible((current) => ({ ...current, [name]: !current[name] }))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Reset password</h2>
        <p>
          Choose a new password for <strong>{email}</strong>.
        </p>
      </div>

      <Input
        id="new-password"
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
          <button
            type="button"
            className={styles.toggle}
            onClick={() => toggle('password')}
            aria-label={visible.password ? 'Hide new password' : 'Show new password'}
          >
            {visible.password ? 'Hide' : 'Show'}
          </button>
        }
      />

      <Input
        id="confirm-password"
        name="confirmPassword"
        type={visible.confirmPassword ? 'text' : 'password'}
        label="Confirm password"
        placeholder="Repeat the new password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        icon={<Icon name="lock" size={16} />}
        trailing={
          <button
            type="button"
            className={styles.toggle}
            onClick={() => toggle('confirmPassword')}
            aria-label={visible.confirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            {visible.confirmPassword ? 'Hide' : 'Show'}
          </button>
        }
      />

      <Button type="submit" fullWidth>
        Reset password
      </Button>

      <button type="button" className={styles.back} onClick={handleBack}>
        Back to sign in
      </button>

      <p className={styles.note}>
        Staff preview. Use 6 or more characters and enter the same password in both fields.
      </p>
    </form>
  )
}
