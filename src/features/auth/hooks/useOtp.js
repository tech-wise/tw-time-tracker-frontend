import { useMutation } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routes } from '../../../routes/routeConfig'
import { ApiError } from '../../../services/api/api-client'
import { clearPendingEmail, resendLoginCode, verifyLoginCode } from '../services/authService'
import { validateOtp } from '../validations/otpSchema'
import { useAuth } from './useAuth'

const LENGTH = 6

function cleanCode(value) {
  return value.replace(/[^a-z0-9]/gi, '').toUpperCase()
}

export function useOtp({ email, otpId, destination }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const inputs = useRef([])
  const [activeOtpId, setActiveOtpId] = useState(otpId)
  const [digits, setDigits] = useState(() => Array(LENGTH).fill(''))
  const [trustDevice, setTrustDevice] = useState(false)
  const [error, setError] = useState('')
  const [resent, setResent] = useState(false)
  const verifyMutation = useMutation({ mutationFn: verifyLoginCode })
  const resendMutation = useMutation({ mutationFn: resendLoginCode })

  function focusAt(index) {
    inputs.current[index]?.focus()
    inputs.current[index]?.select()
  }

  function writeDigits(incoming, start) {
    const nextDigits = cleanCode(incoming).slice(0, LENGTH - start)
    if (!nextDigits) return

    setDigits((current) => {
      const next = [...current]
      nextDigits.split('').forEach((digit, offset) => {
        next[start + offset] = digit
      })
      return next
    })
    setError('')
    setResent(false)
    focusAt(Math.min(start + nextDigits.length, LENGTH - 1))
  }

  function handleChange(index, value) {
    const cleaned = cleanCode(value)
    if (!cleaned) {
      setDigits((current) => {
        const next = [...current]
        next[index] = ''
        return next
      })
      setError('')
      return
    }

    if (cleaned.length > 1) {
      writeDigits(cleaned, index)
      return
    }

    setDigits((current) => {
      const next = [...current]
      next[index] = cleaned
      return next
    })
    setError('')
    setResent(false)
    if (index < LENGTH - 1) focusAt(index + 1)
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      setDigits((current) => {
        const next = [...current]
        next[index - 1] = ''
        return next
      })
      focusAt(index - 1)
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusAt(index - 1)
    }

    if (event.key === 'ArrowRight' && index < LENGTH - 1) {
      event.preventDefault()
      focusAt(index + 1)
    }
  }

  function handlePaste(event) {
    event.preventDefault()
    writeDigits(event.clipboardData.getData('text'), 0)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const code = digits.join('')
    const nextError = validateOtp(code)
    if (nextError) {
      setError(nextError)
      return
    }

    try {
      const user = await verifyMutation.mutateAsync({ otpId: activeOtpId, code, trustDevice })
      login(user)
      const nextPath = user.mustChangePassword ? routes.account : destination || routes.dashboard
      navigate(nextPath, { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : caught.message || 'Invalid code')
    }
  }

  async function handleResend() {
    setError('')
    try {
      const result = await resendMutation.mutateAsync()
      if (result.kind === 'session') {
        login(result.user)
        navigate(result.user.mustChangePassword ? routes.account : destination || routes.dashboard, { replace: true })
        return
      }
      setActiveOtpId(result.otpId)
      setDigits(Array(LENGTH).fill(''))
      setResent(true)
      focusAt(0)
    } catch (caught) {
      setError(caught.message || 'Sign in again to send a new code')
    }
  }

  function handleBack() {
    clearPendingEmail()
    navigate(routes.login, { replace: true })
  }

  return {
    email,
    digits,
    trustDevice,
    setTrustDevice,
    error,
    resent,
    submitting: verifyMutation.isPending || resendMutation.isPending,
    inputs,
    handleChange,
    handleKeyDown,
    handlePaste,
    handleSubmit,
    handleResend,
    handleBack,
  }
}
