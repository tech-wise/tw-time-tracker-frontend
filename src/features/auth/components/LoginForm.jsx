import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { routes } from '../../../routes/routeConfig'
import { useLogin } from '../hooks/useLogin'
import styles from './LoginForm.module.css'

export default function LoginForm() {
  const location = useLocation()
  const navigate = useNavigate()
  const notice = location.state?.notice
  const { values, errors, submitting, handleChange, handleSubmit } = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Sign in</h2>
        <p>Technology Wisdom staff access for attendance.</p>
      </div>

      {notice ? <p className={styles.notice}>{notice}</p> : null}
      {errors.form ? <p className={styles.formError}>{errors.form}</p> : null}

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
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        }
      />

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Signing in' : 'Sign in'}
      </Button>

      <p className={styles.note}>
        A trusted device opens the dashboard. Every other sign-in emails a 6-character code.
      </p>
    </form>
  )
}
