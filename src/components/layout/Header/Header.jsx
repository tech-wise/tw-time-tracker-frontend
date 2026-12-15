import { useLocation } from 'react-router-dom'
import Icon from '../../common/Icon'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { routes } from '../../../routes/routeConfig'
import { formatDashboardStamp, greetingForHour } from '../../../utils/formatDate'
import styles from './Header.module.css'

export default function Header({ onMenuClick }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const now = new Date()
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const pageTitle = {
    [routes.employees]: 'Employees',
    [routes.notifications]: 'Notifications',
  }[pathname]

  return (
    <header className={styles.header}>
      <button type="button" className={styles.menu} onClick={onMenuClick} aria-label="Open navigation">
        <Icon name="menu" />
      </button>
      <div>
        <h1>{pageTitle ?? `${greetingForHour(now.getHours())}, ${firstName}`}</h1>
        <p>{formatDashboardStamp(now)}</p>
      </div>
    </header>
  )
}
