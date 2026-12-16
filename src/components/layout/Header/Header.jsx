import { useLocation } from 'react-router-dom'
import logo from '../../../assets/images/tw_logo.svg'
import Icon from '../../common/Icon'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { routes } from '../../../routes/routeConfig'
import { formatDashboardStamp, greetingForHour } from '../../../utils/formatDate'
import styles from './Header.module.css'

function TimeTrackerMark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 8.2V12l2.8 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function BrandBar({ onMenuClick }) {
  return (
    <header className={styles.brand}>
      <div className={styles.brandStart}>
        <button type="button" className={styles.menu} onClick={onMenuClick} aria-label="Open navigation">
          <Icon name="menu" />
        </button>
        <TimeTrackerMark />
        <div className={styles.brandCopy}>
          <p className={styles.product}>Time Tracker</p>
          <p className={styles.tagline}>Attendance and workforce hours</p>
        </div>
      </div>
      <img className={styles.logo} src={logo} alt="Technology Wisdom" />
    </header>
  )
}

export default function Header() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const now = new Date()
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const pageTitle = {
    [routes.account]: 'Account',
    [routes.departments]: 'Departments',
    [routes.employees]: 'Employees',
    [routes.notifications]: 'Notifications',
  }[pathname]

  return (
    <div className={styles.header}>
      <h1>{pageTitle ?? `${greetingForHour(now.getHours())}, ${firstName}`}</h1>
      <p>{formatDashboardStamp(now)}</p>
    </div>
  )
}
