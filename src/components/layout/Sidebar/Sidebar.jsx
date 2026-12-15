import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Button from '../../common/Button'
import Icon from '../../common/Icon'
import { managementNav, otherNav, primaryNav, roleOptions } from '../../../constants/navigation'
import { getUnreadCount } from '../../../features/notifications/services/notificationService'
import { routes } from '../../../routes/routeConfig'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import styles from './Sidebar.module.css'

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

const roleLabels = Object.fromEntries(roleOptions.map((option) => [option.value, option.label.replace(' View', '')]))

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const profileRef = useRef(null)
  const [role, setRole] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [switchingRole, setSwitchingRole] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined

    function handlePointerDown(event) {
      if (!profileRef.current?.contains(event.target)) {
        setMenuOpen(false)
        setSwitchingRole(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSwitchingRole(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  async function handleLogout() {
    await logout()
    navigate(routes.login, { replace: true })
  }

  return (
    <>
      {open ? (
        <button type="button" className={styles.backdrop} aria-label="Close navigation" onClick={onClose} />
      ) : null}
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.profileWrap} ref={profileRef}>
          <button
            type="button"
            className={styles.profile}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => {
              setMenuOpen((current) => !current)
              setSwitchingRole(false)
            }}
          >
            <span className={styles.avatar} aria-hidden="true">
              <svg viewBox="0 0 40 40" width="40" height="40">
                <circle cx="20" cy="20" r="20" fill="#fff" />
                <circle cx="20" cy="16" r="6" />
                <path d="M8 33.5c1.4-6.4 5.6-9.6 12-9.6s10.6 3.2 12 9.6A20 20 0 0 1 20 38a20 20 0 0 1-12-4.5Z" />
              </svg>
            </span>
            <span>
              <span className={styles.name}>{user?.name}</span>
              <span className={styles.role}>{role ? roleLabels[role] : user?.role}</span>
            </span>
          </button>
          {menuOpen ? (
            <div className={styles.menu} role="menu">
              {switchingRole ? (
                roleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={role === option.value}
                    className={role === option.value ? styles.menuCurrent : ''}
                    onClick={() => {
                      setRole(option.value)
                      setMenuOpen(false)
                      setSwitchingRole(false)
                    }}
                  >
                    <Icon name="user" size={16} />
                    <span>{roleLabels[option.value]}</span>
                  </button>
                ))
              ) : (
                <>
                  <button type="button" role="menuitem" onClick={() => setSwitchingRole(true)}>
                    <Icon name="users" size={16} />
                    <span>Switch roles</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      setSwitchingRole(false)
                      navigate(routes.account)
                    }}
                  >
                    <Icon name="settings" size={16} />
                    <span>Update profile</span>
                  </button>
                </>
              )}
            </div>
          ) : null}
        </div>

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
