import { styled } from '@mui/material/styles'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { managementNav, otherNav, primaryNav, roleOptions } from '../../../constants/navigation'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { getUnreadCount } from '../../../features/notifications/services/notificationService'
import { routes } from '../../../routes/routeConfig'
import { tokens } from '../../../theme'
import Button from '../../common/Button'
import Icon from '../../common/Icon'

const Backdrop = styled('button')({
  position: 'fixed',
  inset: 0,
  zIndex: 20,
  border: 0,
  background: 'rgba(17, 24, 39, 0.28)',
  '@media (max-width: 960px)': { display: 'block', top: 'var(--topbar-height, 0)' },
  '@media (min-width: 961px)': { display: 'none' },
})

const Aside = styled('aside', {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ open }) => ({
  position: 'relative',
  zIndex: 21,
  display: 'flex',
  flexDirection: 'column',
  width: 272,
  flex: 'none',
  height: '100%',
  margin: 0,
  padding: '20px 12px 16px',
  background: tokens.hero,
  color: '#fff',
  border: 0,
  borderRadius: 0,
  minHeight: 0,
  overflow: 'auto',
  '@media (max-width: 960px)': {
    position: 'fixed',
    top: 'var(--topbar-height, 0)',
    bottom: 0,
    left: 0,
    display: open ? 'flex' : 'none',
    height: 'auto',
    maxHeight: 'none',
  },
}))

const ProfileWrap = styled('div')({ position: 'relative' })

const Profile = styled('button')({
  display: 'flex',
  gap: 10,
  alignItems: 'center',
  width: '100%',
  padding: 6,
  border: 0,
  borderRadius: 12,
  background: 'transparent',
  color: 'inherit',
  textAlign: 'left',
  '&:hover, &[aria-expanded="true"]': { background: 'rgba(255, 255, 255, 0.1)' },
})

const Avatar = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 40,
  height: 40,
  flex: 'none',
  overflow: 'hidden',
  borderRadius: '50%',
  background: '#fff',
  color: tokens.brand,
  boxShadow: '0 0 0 2px rgba(255, 255, 255, 0.28)',
  '& svg': { display: 'block', fill: 'currentColor' },
})

const Name = styled('span')({
  display: 'block',
  color: '#fff',
  fontSize: 14,
  fontWeight: 650,
  lineHeight: 1.2,
})

const Role = styled('span')({
  display: 'block',
  marginTop: 2,
  color: 'rgba(255, 255, 255, 0.72)',
  fontSize: 12,
})

const Menu = styled('div')({
  position: 'absolute',
  top: 'calc(100% + 8px)',
  left: 0,
  right: 0,
  zIndex: 5,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  padding: 6,
  borderRadius: 14,
  background: '#fff',
  boxShadow: '0 16px 40px rgba(10, 58, 114, 0.18)',
  '& button': {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    minHeight: 40,
    padding: '0 10px',
    border: 0,
    borderRadius: 10,
    background: 'transparent',
    color: '#122033',
    textAlign: 'left',
    fontSize: 14,
  },
  '& button:hover, & button[aria-checked="true"]': { background: tokens.brandSoft },
})

const Nav = styled('nav')({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  marginTop: 18,
})

const Group = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  marginTop: 10,
})

const GroupLabel = styled('p')({
  margin: '0 12px 4px',
  color: 'rgba(255, 255, 255, 0.62)',
  fontSize: 12,
})

const itemStyles = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: '100%',
  height: 36,
  padding: '0 12px',
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: 'rgba(255, 255, 255, 0.88)',
  textAlign: 'left',
  textDecoration: 'none',
  '&:hover': { background: 'rgba(255, 255, 255, 0.12)' },
  '&.active': { background: 'rgba(255, 255, 255, 0.16)', color: '#fff', fontWeight: 650 },
}

const ItemLink = styled(NavLink)(itemStyles)
const ItemButton = styled('button')(itemStyles)

const Badge = styled('span')({
  marginLeft: 'auto',
  minWidth: 24,
  height: 20,
  padding: '0 6px',
  borderRadius: 999,
  background: tokens.brandSoft,
  color: tokens.brand,
  fontSize: 12,
  fontWeight: 600,
  display: 'grid',
  placeItems: 'center',
})

const Bottom = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  marginTop: 'auto',
  paddingTop: 18,
})

function NavItem({ item, onNavigate }) {
  const content = (
    <>
      <Icon name={item.icon} size={18} />
      <span>{item.label}</span>
      {item.id === 'notifications' ? <Badge>{getUnreadCount()}</Badge> : null}
    </>
  )

  if (item.to) {
    return (
      <ItemLink to={item.to} onClick={onNavigate}>
        {content}
      </ItemLink>
    )
  }

  return (
    <ItemButton type="button">
      {content}
    </ItemButton>
  )
}

function NavGroup({ label, items, onNavigate }) {
  return (
    <Group>
      <GroupLabel>{label}</GroupLabel>
      {items.map((item) => (
        <NavItem key={item.id} item={item} onNavigate={onNavigate} />
      ))}
    </Group>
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
      {open ? <Backdrop type="button" aria-label="Close navigation" onClick={onClose} /> : null}
      <Aside open={open}>
        <ProfileWrap ref={profileRef}>
          <Profile
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => {
              setMenuOpen((current) => !current)
              setSwitchingRole(false)
            }}
          >
            <Avatar aria-hidden="true">
              <svg viewBox="0 0 40 40" width="40" height="40">
                <circle cx="20" cy="20" r="20" fill="#fff" />
                <circle cx="20" cy="16" r="6" />
                <path d="M8 33.5c1.4-6.4 5.6-9.6 12-9.6s10.6 3.2 12 9.6A20 20 0 0 1 20 38a20 20 0 0 1-12-4.5Z" />
              </svg>
            </Avatar>
            <span>
              <Name>{user?.name}</Name>
              <Role>{role ? roleLabels[role] : user?.role}</Role>
            </span>
          </Profile>
          {menuOpen ? (
            <Menu role="menu">
              {switchingRole ? (
                roleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={role === option.value}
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
            </Menu>
          ) : null}
        </ProfileWrap>

        <Nav aria-label="Main">
          {primaryNav.map((item) => (
            <NavItem key={item.id} item={item} onNavigate={onClose} />
          ))}
          <NavGroup label="Management" items={managementNav} onNavigate={onClose} />
          <NavGroup label="Others" items={otherNav} onNavigate={onClose} />
        </Nav>

        <Bottom>
          <Button
            variant="danger"
            onDark
            icon={<Icon name="logout" size={16} />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Bottom>
      </Aside>
    </>
  )
}
