import { keyframes, styled } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import logo from '../../../assets/images/tw_logo.svg'
import { tokens } from '../../../theme'

const arrive = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`
const fill = keyframes`to { width: 100%; }`
const leave = keyframes`to { opacity: 0; visibility: hidden; }`

const HOLD_MS = 1700
const LEAVE_MS = 450

const Screen = styled('div', {
  shouldForwardProp: (prop) => prop !== 'leaving',
})(({ leaving }) => ({
  position: 'fixed',
  inset: 0,
  zIndex: 2000,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 18,
  padding: 32,
  background: tokens.hero,
  color: '#fff',
  ...(leaving ? { animation: `${leave} 0.45s ease forwards` } : {}),
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}))

const Logo = styled('img')({
  width: 'min(420px, 78vw)',
  height: 'auto',
  animation: `${arrive} 0.7s ease both`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
})

const Name = styled('p')({
  margin: 0,
  color: 'rgba(255, 255, 255, 0.86)',
  fontSize: 13,
  fontWeight: 650,
  letterSpacing: '0.24em',
  textTransform: 'uppercase',
})

const Track = styled('span')({
  width: 148,
  height: 3,
  marginTop: 6,
  overflow: 'hidden',
  borderRadius: 999,
  background: 'rgba(255, 255, 255, 0.22)',
})

const Bar = styled('span')({
  display: 'block',
  width: 0,
  height: '100%',
  borderRadius: 'inherit',
  background: '#fff',
  animation: `${fill} 1.5s ease forwards`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none', width: '100%' },
})

export default function SplashScreen({ onDone }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduceMotion ? 400 : HOLD_MS
    const leaveMs = reduceMotion ? 0 : LEAVE_MS
    const leaveTimer = window.setTimeout(() => setLeaving(true), hold)
    const doneTimer = window.setTimeout(onDone, hold + leaveMs)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <Screen leaving={leaving} role="status" aria-live="polite" aria-label="Technology Wisdom Time Tracker">
      <Logo src={logo} alt="Technology Wisdom" />
      <Name>Time Tracker</Name>
      <Track aria-hidden="true">
        <Bar />
      </Track>
    </Screen>
  )
}
