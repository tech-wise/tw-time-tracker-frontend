import { useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { useResetPassword } from '../hooks/useResetPassword'
import styles from './PasswordForm.module.css'

export default function ResetPasswordForm({ email, notice }) {
  const { values, errors, submitting, handleChange, handleSubmit, handleBack } = useResetPassword(email)
  const [visible, setVisible] = useState({ password: false, confirmPassword: false })

  function toggle(name) {
    setVisible((current) => ({ ...current, [name]: !current[name] }))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Reset password</h2>
        <p>
          Enter the code emailed to <strong>{email}</strong>, then choose a new password.
        </p>
      </div>

      {notice ? <p className={styles.notice}>{notice}</p> : null}
      {errors.form ? <p className={styles.formError}>{errors.form}</p> : null}

      <Input
        id="reset-code"
        name="code"
        label="Reset code"
        placeholder="6 characters"
        autoComplete="one-time-code"
        value={values.code}
        onChange={handleChange}
        error={errors.code}
        icon={<Icon name="hash" size={16} />}
      />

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

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Updating' : 'Reset password'}
      </Button>

      <button type="button" className={styles.back} onClick={handleBack}>
        Back to sign in
      </button>

      <p className={styles.note}>Use 12 or more characters, with an uppercase letter, a lowercase letter, a digit, and a symbol.</p>
    </form>
  )
}
