import Button from '../../../components/common/Button'
import { useOtp } from '../hooks/useOtp'
import styles from './OtpForm.module.css'

export default function OtpForm({ email, otpId, destination }) {
  const {
    digits,
    trustDevice,
    setTrustDevice,
    error,
    resent,
    submitting,
    inputs,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleSubmit,
    handleResend,
    handleBack,
  } = useOtp({ email, otpId, destination })

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.intro}>
        <h2>Enter the code</h2>
        <p>
          We sent a 6-character code to <strong>{email}</strong>.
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
              inputMode="text"
              autoCapitalize="characters"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Character ${index + 1}`}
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

      <label className={styles.trust}>
        <input
          type="checkbox"
          checked={trustDevice}
          onChange={(event) => setTrustDevice(event.target.checked)}
        />
        <span>Trust this device for 30 days</span>
      </label>

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Checking' : 'Verify'}
      </Button>

      <div className={styles.actions}>
        <button type="button" onClick={handleBack} disabled={submitting}>
          Back to sign in
        </button>
        <button type="button" onClick={handleResend} disabled={submitting}>
          Resend code
        </button>
      </div>

      {resent ? <p className={styles.sent}>A new code was emailed.</p> : null}

      <p className={styles.note}>The code can include letters. A trusted device skips this step next time.</p>
    </form>
  )
}
