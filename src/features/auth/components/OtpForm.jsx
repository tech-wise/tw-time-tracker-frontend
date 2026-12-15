import Button from '../../../components/common/Button'
import { useOtp } from '../hooks/useOtp'
import styles from './OtpForm.module.css'

export default function OtpForm({ email, destination }) {
  const {
    digits,
    error,
    resent,
    inputs,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleSubmit,
    handleResend,
    handleBack,
  } = useOtp({ email, destination })

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Enter the code</h2>
        <p>
          We sent a 6-digit code to <strong>{email}</strong>.
        </p>
      </div>

      <div className={styles.field}>
        <span id="otp-label">Verification code</span>
        <div className={styles.digits} role="group" aria-labelledby="otp-label">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node
              }}
              value={digit}
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1}`}
              aria-invalid={Boolean(error)}
              maxLength={index === 0 ? 6 : 1}
              autoFocus={index === 0}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
            />
          ))}
        </div>
        {error ? <p className={styles.error}>{error}</p> : null}
      </div>

      <Button type="submit" fullWidth>
        Verify
      </Button>

      <div className={styles.actions}>
        <button type="button" onClick={handleBack}>
          Back to sign in
        </button>
        <button type="button" onClick={handleResend}>
          Resend code
        </button>
      </div>

      {resent ? <p className={styles.sent}>A new code is ready.</p> : null}

      <p className={styles.note}>Staff preview. Any 6-digit code opens the dashboard.</p>
    </form>
  )
}
