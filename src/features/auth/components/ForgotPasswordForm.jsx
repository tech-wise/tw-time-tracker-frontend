import { styled } from '@mui/material/styles'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'
import { useForgotPassword } from '../hooks/useForgotPassword'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
})

const Intro = styled('div')({
  '& h2': { fontSize: 24, fontWeight: 650, letterSpacing: '-0.03em' },
  '& p': { marginTop: 4, color: tokens.textSecondary },
})

const Back = styled('button')({
  border: 0,
  background: 'transparent',
  padding: 0,
  color: tokens.brandForeground,
  fontSize: 13,
  fontWeight: 600,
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

export default function ForgotPasswordForm() {
  const { values, errors, submitting, handleChange, handleSubmit, handleBack } = useForgotPassword()

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <Intro>
        <h2>Forgot password</h2>
        <p>Enter the work email for your Technology Wisdom account.</p>
      </Intro>

      <Input
        id="forgot-email"
        name="email"
        type="email"
        label="Email"
        placeholder="name@company.com"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
        icon={<Icon name="mail" size={16} />}
      />

      {errors.form ? <FormError>{errors.form}</FormError> : null}

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Sending' : 'Continue'}
      </Button>

      <Back type="button" onClick={handleBack}>
        Back to sign in
      </Back>

      <Note>If the email belongs to an account, a reset code is sent.</Note>
    </Form>
  )
}
