import { useEffect, useState } from 'react'
import logo from '../../../assets/images/tw_logo.svg'
import styles from './SplashScreen.module.css'

const HOLD_MS = 1700
const LEAVE_MS = 450

export default function SplashScreen({ onDone }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduceMotion ? 400 : HOLD_MS
    const leave = reduceMotion ? 0 : LEAVE_MS
    const leaveTimer = window.setTimeout(() => setLeaving(true), hold)
    const doneTimer = window.setTimeout(onDone, hold + leave)

    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <div
      className={`${styles.screen} ${leaving ? styles.leaving : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Technology Wisdom Time Tracker"
    >
      <img className={styles.logo} src={logo} alt="Technology Wisdom" />
      <p className={styles.name}>Time Tracker</p>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.bar} />
      </span>
    </div>
  )
}
