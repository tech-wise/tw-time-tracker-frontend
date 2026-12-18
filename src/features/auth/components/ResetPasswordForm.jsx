import { styled } from '@mui/material/styles'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'
import { useResetPassword } from '../hooks/useResetPassword'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
})

const Intro = styled('div')({
  '& h2': { fontSize: 24, fontWeight: 650, letterSpacing: '-0.03em' },
  '& p': { marginTop: 4, color: tokens.textSecondary },
  '& strong': { color: tokens.text, fontWeight: 650 },
})

const Toggle = styled('button')({
  border: 0,
  background: 'transparent',
  padding: 0,
  color: tokens.textSecondary,
  fontSize: 12,
  fontWeight: 600,
})

const Back = styled('button')({
  border: 0,
  background: 'transparent',
  padding: 0,
  color: tokens.brandForeground,
  fontSize: 13,
  fontWeight: 600,
})

const Notice = styled('p')({
  color: tokens.brandForeground,
  fontSize: 13,
  fontWeight: 600,
  lineHeight: 1.5,
})

const FormError = styled('p')({
  color: tokens.redForeground,
  fontSize: 13,
  lineHeight: 1.5,
})

const Note = styled('p')({
  color: tokens.textMuted,
  fontSize: 12,
  lineHeight: 1.5,
})

export default function ResetPasswordForm({ email, notice }) {
  const { values, errors, submitting, handleChange, handleSubmit, handleBack } = useResetPassword(email)
  const [visible, setVisible] = useState({ password: false, confirmPassword: false })

  function toggle(name) {
    setVisible((current) => ({ ...current, [name]: !current[name] }))
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <Intro>
        <h2>Reset password</h2>
        <p>
          Enter the code emailed to <strong>{email}</strong>, then choose a new password.
        </p>
      </Intro>

      {notice ? <Notice>{notice}</Notice> : null}
      {errors.form ? <FormError>{errors.form}</FormError> : null}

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
          <Toggle
            type="button"
            onClick={() => toggle('password')}
            aria-label={visible.password ? 'Hide new password' : 'Show new password'}
          >
            {visible.password ? 'Hide' : 'Show'}
          </Toggle>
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
          <Toggle
            type="button"
            onClick={() => toggle('confirmPassword')}
            aria-label={visible.confirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            {visible.confirmPassword ? 'Hide' : 'Show'}
          </Toggle>
        }
      />

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Updating' : 'Reset password'}
      </Button>

      <Back type="button" onClick={handleBack}>
        Back to sign in
      </Back>

      <Note>Use 12 or more characters, with an uppercase letter, a lowercase letter, a digit, and a symbol.</Note>
    </Form>
  )
}
