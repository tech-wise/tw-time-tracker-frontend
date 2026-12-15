import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import { useForgotPassword } from '../hooks/useForgotPassword'
import styles from './PasswordForm.module.css'

export default function ForgotPasswordForm() {
  const { values, errors, submitting, handleChange, handleSubmit, handleBack } = useForgotPassword()

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Forgot password</h2>
        <p>Enter the work email for your Technology Wisdom account.</p>
      </div>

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

      {errors.form ? <p className={styles.formError}>{errors.form}</p> : null}

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Sending' : 'Continue'}
      </Button>

      <button type="button" className={styles.back} onClick={handleBack}>
        Back to sign in
      </button>

      <p className={styles.note}>If the email belongs to an account, a reset code is sent.</p>
    </form>
  )
}
