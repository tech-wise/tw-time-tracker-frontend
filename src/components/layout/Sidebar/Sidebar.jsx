import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { NavLink, useNavigate } from 'react-router-dom'
import { managementNav, otherNav, primaryNav } from '../../../constants/navigation'
import { useColorMode } from '../../../contexts/ColorModeContext'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { hasPermission, isAdminRole } from '../../../features/auth/permissions'
import { getProfile } from '../../../features/auth/services/authService'
import { EmployeeAvatar } from '../../../features/employees/components/EmployeeName'
import { getUnreadCount } from '../../../features/notifications/services/notificationService'
import { routes } from '../../../routes/routeConfig'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import Button from '../../common/Button'

const navIcons = {
  dashboard: DashboardOutlinedIcon,
  bell: NotificationsNoneOutlinedIcon,
  building: ApartmentOutlinedIcon,
  shield: ShieldOutlinedIcon,
  user: PersonOutlineOutlinedIcon,
  unmarked: EventBusyOutlinedIcon,
  'marked-log': FactCheckOutlinedIcon,
  holiday: CalendarMonthOutlinedIcon,
  file: DescriptionOutlinedIcon,
  settings: SettingsOutlinedIcon,
  logout: LogoutOutlinedIcon,
}

const NavIcon = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: 18,
  height: 18,
  color: 'inherit',
  '& > svg': { fontSize: 18 },
})

function SidebarIcon({ name }) {
  const Glyph = navIcons[name]
  if (!Glyph) return null
  return (
    <NavIcon aria-hidden="true">
      <Glyph fontSize="inherit" />
    </NavIcon>
  )
}

const Backdrop = styled('button', {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ open }) => ({
  position: 'fixed',
  inset: 0,
  top: 'var(--topbar-height, 0)',
  zIndex: 20,
  border: 0,
  background: 'rgba(17, 24, 39, 0.28)',
  opacity: open ? 1 : 0,
  pointerEvents: open ? 'auto' : 'none',
  transition: 'opacity 200ms ease',
  '@media (min-width: 961px)': { display: 'none' },
}))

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
  background: tokens.nav,
  color: '#fff',
  border: 0,
  borderRight: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: 0,
  minHeight: 0,
  overflow: 'auto',
  '@media (max-width: 960px)': {
    position: 'fixed',
    top: 'var(--topbar-height, 0)',
    bottom: 0,
    left: 0,
    display: 'flex',
    height: 'auto',
    maxHeight: 'none',
    transform: open ? 'translateX(0)' : 'translateX(-100%)',
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
    pointerEvents: open ? 'auto' : 'none',
    willChange: 'transform',
  },
}))

const Profile = styled(NavLink)({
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
  textDecoration: 'none',
  '&:hover': { background: 'rgba(255, 255, 255, 0.1)' },
})

const AvatarSlot = styled('span')({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  borderRadius: '50%',
  boxShadow: '0 0 0 2px rgba(255, 255, 255, 0.28)',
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
  background: 'rgba(255, 255, 255, 0.16)',
  color: '#fff',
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
      <SidebarIcon name={item.icon} />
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

function personFromSession(user) {
  const firstName = user?.firstName?.trim() ?? ''
  const lastName = user?.lastName?.trim() ?? ''
  if (!firstName && !lastName) return null
  return {
    id: user.id,
    firstName,
    lastName,
  }
}

function visibleItems(items, user) {
  return items.filter((item) => {
    if (item.adminOnly && !isAdminRole(user)) return false
    if (item.permission && !hasPermission(user, item.permission)) return false
    return true
  })
}

function NavGroup({ label, items, onNavigate }) {
  if (!items.length) return null

  return (
    <Group>
      <GroupLabel>{label}</GroupLabel>
      {items.map((item) => (
        <NavItem key={item.id} item={item} onNavigate={onNavigate} />
      ))}
    </Group>
  )
}

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const { mode, toggleMode } = useColorMode()
  const navigate = useNavigate()
  const isMobileNav = useMediaQuery('(max-width: 960px)')
  const drawerClosed = isMobileNav && !open
  const profileQuery = useQuery({
    queryKey: queryKeys.profile,
    queryFn: getProfile,
    enabled: Boolean(user) && !user.mustChangePassword,
  })
  const person = profileQuery.data ?? personFromSession(user)

  async function handleLogout() {
    await logout()
    navigate(routes.login, { replace: true })
  }

  return (
    <>
      <Backdrop
        type="button"
        open={open}
        aria-label="Close navigation"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <Aside open={open} aria-hidden={drawerClosed} inert={drawerClosed}>
        <Profile to={routes.account} onClick={onClose}>
          <AvatarSlot aria-hidden="true">
            <EmployeeAvatar employee={person} size={40} />
          </AvatarSlot>
          <span>
            <Name>{user?.name}</Name>
            <Role>{user?.role}</Role>
          </span>
        </Profile>

        <Nav aria-label="Main">
          {visibleItems(primaryNav, user).map((item) => (
            <NavItem key={item.id} item={item} onNavigate={onClose} />
          ))}
          <NavGroup label="Management" items={visibleItems(managementNav, user)} onNavigate={onClose} />
          <NavGroup label="Others" items={visibleItems(otherNav, user)} onNavigate={onClose} />
        </Nav>

        <Bottom>
          <ItemButton type="button" aria-label={mode === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggleMode}>
            <NavIcon aria-hidden="true">
              {mode === 'dark' ? <LightModeOutlinedIcon fontSize="inherit" /> : <DarkModeOutlinedIcon fontSize="inherit" />}
            </NavIcon>
            <span>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </ItemButton>
          <Button
            variant="danger"
            onDark
            icon={
              <NavIcon aria-hidden="true" style={{ width: 16, height: 16 }}>
                <LogoutOutlinedIcon style={{ fontSize: 16 }} />
              </NavIcon>
            }
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Bottom>
      </Aside>
    </>
  )
}
