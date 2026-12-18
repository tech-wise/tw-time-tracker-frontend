import { styled } from '@mui/material/styles'
import Button from '../../../components/common/Button'
import { tokens } from '../../../theme'
import { useOtp } from '../hooks/useOtp'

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

const Field = styled('div')({
  '& > span': {
    display: 'block',
    marginBottom: 6,
    fontSize: 13,
    fontWeight: 600,
    color: tokens.text,
  },
})

const Digits = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  gap: 8,
  '& input': {
    width: '100%',
    height: 52,
    border: `1px solid ${tokens.border}`,
    borderRadius: 12,
    background: tokens.surface,
    color: tokens.text,
    fontSize: 20,
    fontWeight: 650,
    textAlign: 'center',
    '&:focus': { borderColor: tokens.brand, outline: 'none' },
    '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus': {
      WebkitTextFillColor: tokens.text,
      boxShadow: '0 0 0 1000px #fff inset',
    },
  },
})

const ErrorText = styled('p')({
  marginTop: 6,
  fontSize: 12,
  color: tokens.redForeground,
})

const Trust = styled('label')({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  color: tokens.text,
  fontSize: 13,
  '& input': { width: 16, height: 16, accentColor: tokens.brand },
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  '& button': {
    border: 0,
    background: 'transparent',
    padding: 0,
    color: tokens.brandForeground,
    fontSize: 13,
    fontWeight: 600,
    '&:disabled': { opacity: 0.6 },
  },
})

const Sent = styled('p')({
  color: tokens.brandForeground,
  fontSize: 12,
  lineHeight: 1.5,
})

const Note = styled('p')({
  color: tokens.textMuted,
  fontSize: 12,
  lineHeight: 1.5,
})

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
    <Form onSubmit={handleSubmit} noValidate>
      <Intro>
        <h2>Enter the code</h2>
        <p>
          We sent a 6-character code to <strong>{email}</strong>.
        </p>
      </Intro>

      <Field>
        <span id="otp-label">Verification code</span>
        <Digits role="group" aria-labelledby="otp-label">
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
        </Digits>
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Field>

      <Trust>
        <input
          type="checkbox"
          checked={trustDevice}
          onChange={(event) => setTrustDevice(event.target.checked)}
        />
        <span>Trust this device for 30 days</span>
      </Trust>

      <Button type="submit" fullWidth disabled={submitting}>
        {submitting ? 'Checking' : 'Verify'}
      </Button>

      <Actions>
        <button type="button" onClick={handleBack} disabled={submitting}>
          Back to sign in
        </button>
        <button type="button" onClick={handleResend} disabled={submitting}>
          Resend code
        </button>
      </Actions>

      {resent ? <Sent>A new code was emailed.</Sent> : null}

      <Note>The code can include letters. A trusted device skips this step next time.</Note>
    </Form>
  )
}
