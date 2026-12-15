import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Button from '../../common/Button'
import Icon from '../../common/Icon'
import Input from '../../common/Input'
import Select from '../../common/Select'
import { devices } from '../../../constants/dashboard'
import { managementNav, otherNav, primaryNav, roleOptions } from '../../../constants/navigation'
import { getUnreadCount } from '../../../features/notifications/services/notificationService'
import { routes } from '../../../routes/routeConfig'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import styles from './Sidebar.module.css'

function LogoMark() {
  return (
    <span className={styles.logo} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="7.5" stroke="#fff" strokeWidth="1.8" />
        <path d="M12 8.2V12l2.8 1.8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function NavItem({ item, onNavigate }) {
  const content = (
    <>
      <Icon name={item.icon} size={18} />
      <span>{item.label}</span>
      {item.id === 'notifications' ? (
        <span className={styles.badge}>{getUnreadCount()}</span>
      ) : null}
    </>
  )

  if (item.to) {
    return (
      <NavLink
        to={item.to}
        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
        onClick={onNavigate}
      >
        {content}
      </NavLink>
    )
  }

  return (
    <button type="button" className={styles.item}>
      {content}
    </button>
  )
}

function NavGroup({ label, items, onNavigate }) {
  return (
    <div className={styles.group}>
      <p className={styles.groupLabel}>{label}</p>
      {items.map((item) => (
        <NavItem key={item.id} item={item} onNavigate={onNavigate} />
      ))}
    </div>
  )
}

export default function Sidebar({ query, onQueryChange, open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('admin')
  const [devicesOpen, setDevicesOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate(routes.login, { replace: true })
  }

  return (
    <>
      {open ? (
        <button type="button" className={styles.backdrop} aria-label="Close navigation" onClick={onClose} />
      ) : null}
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.profile}>
          <LogoMark />
          <div>
            <p className={styles.name}>{user?.name}</p>
            <Select
              id="workspace-role"
              variant="plain"
              value={role}
              onChange={setRole}
              options={roleOptions}
            />
          </div>
        </div>

        <button
          type="button"
          className={styles.status}
          aria-expanded={devicesOpen}
          onClick={() => setDevicesOpen((current) => !current)}
        >
          <span className={styles.deviceIcon}>
            <Icon name="device" size={16} />
          </span>
          <span className={styles.statusCopy}>
            <span className={styles.statusTitle}>NFC Device Status</span>
            <span className={styles.statusMeta}>
              <span className={styles.dot} />
              8 Devices · Online
            </span>
          </span>
          <Icon name="chevron-down" size={16} />
        </button>
        {devicesOpen ? (
          <ul className={styles.deviceList}>
            {devices.map((device) => (
              <li key={device}>{device}</li>
            ))}
          </ul>
        ) : null}

        <Input
          id="sidebar-search"
          className={styles.search}
          aria-label="Search employees"
          placeholder="Search"
          value={query}
          icon={<Icon name="search" size={16} />}
          onChange={(event) => onQueryChange(event.target.value)}
        />

        <nav className={styles.nav} aria-label="Main">
          {primaryNav.map((item) => (
            <NavItem key={item.id} item={item} onNavigate={onClose} />
          ))}
          <NavGroup label="Management" items={managementNav} onNavigate={onClose} />
          <NavGroup label="Others" items={otherNav} onNavigate={onClose} />
        </nav>

        <div className={styles.bottom}>
          <section className={styles.promo}>
            <div className={styles.promoTitle}>
              <Icon name="sparkles" size={16} />
              <span>AI Features</span>
            </div>
            <p>Your work will be easier with attendance insights in one place.</p>
            <Button size="sm" variant="primary">
              Try Now
            </Button>
          </section>
          <Button variant="danger" className={styles.logout} icon={<Icon name="logout" size={16} />} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </aside>
    </>
  )
}
