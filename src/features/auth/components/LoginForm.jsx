import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { routes } from '../../../routes/routeConfig'
import { tokens } from '../../../theme'
import { useLogin } from '../hooks/useLogin'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
})

const Intro = styled('div')({
  '& h2': { fontSize: 24, fontWeight: 650, letterSpacing: '-0.03em' },
  '& p': { marginTop: 4, color: tokens.textSecondary },
})

const Toggle = styled('button')({
  border: 0,
  background: 'transparent',
  color: tokens.textSecondary,
  fontSize: 12,
  fontWeight: 600,
  padding: 0,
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

export default function LoginForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const notice = location.state?.notice
  const { values, errors, submitting, handleChange, handleSubmit } = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <Intro>
        <h2>Sign in</h2>
        <p>Technology Wisdom staff access for attendance.</p>
      </Intro>

      {notice ? <Notice>{notice}</Notice> : null}
      {errors.form ? <FormError>{errors.form}</FormError> : null}

      <Input
        id="email"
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

      <Input
        id="password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        label="Password"
        placeholder="Pasword"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
        icon={<Icon name="lock" size={16} />}
        labelAction={
          <Link
            to={routes.forgotPassword}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              navigate(routes.forgotPassword)
            }}
          >
            Forgot password?
          </Link>
        }
        trailing={
          <Toggle
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </Toggle>
        }
      />

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Signing in' : 'Sign in'}
      </Button>

      <Note>
        A trusted device opens the dashboard. Every other sign-in emails a 6-character code.
      </Note>
    </Form>
  )
}
