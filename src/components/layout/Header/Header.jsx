import { styled } from '@mui/material/styles'
import { useLocation } from 'react-router-dom'
import appLogo from '../../../assets/images/logo.svg'
import companyLogo from '../../../assets/images/tw_logo.svg'
import { useAuth } from '../../../features/auth/hooks/useAuth'
import { tokens } from '../../../theme'
import { formatDashboardStamp, greetingForHour } from '../../../utils/formatDate'
import { routes } from '../../../routes/routeConfig'
import Icon from '../../common/Icon'

const Brand = styled('header')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  flex: 'none',
  zIndex: 30,
  height: 76,
  padding: '0 24px',
  background: 'transparent',
  color: '#fff',
  borderBottom: '1px solid rgba(255, 255, 255, 0.18)',
  '@media (max-width: 960px)': { height: 68, padding: '0 14px', gap: 12 },
})

const BrandStart = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  minWidth: 0,
})

const AppMark = styled('img')({
  display: 'block',
  width: 42,
  height: 42,
  flex: 'none',
  borderRadius: 12,
  objectFit: 'cover',
  background: '#fff',
  boxShadow: '0 0 0 1px rgba(255, 255, 255, 0.28)',
  '@media (max-width: 960px)': { width: 36, height: 36, borderRadius: 10 },
})

const Logo = styled('img')({
  height: 46,
  width: 'auto',
  flex: 'none',
  '@media (max-width: 960px)': { height: 34 },
})

const Product = styled('p')({
  fontSize: 18,
  fontWeight: 700,
  letterSpacing: '-0.03em',
  lineHeight: 1.15,
  '@media (max-width: 960px)': { fontSize: 16 },
})

const Tagline = styled('p')({
  marginTop: 2,
  color: 'rgba(255, 255, 255, 0.78)',
  fontSize: 12,
  lineHeight: 1.3,
  '@media (max-width: 960px)': { display: 'none' },
})

const Menu = styled('button')({
  display: 'none',
  placeItems: 'center',
  width: 38,
  height: 38,
  flex: 'none',
  border: '1px solid rgba(255, 255, 255, 0.28)',
  borderRadius: 12,
  background: 'rgba(255, 255, 255, 0.12)',
  color: '#fff',
  '@media (max-width: 960px)': { display: 'grid' },
})

const PageHeader = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  flexWrap: 'wrap',
  width: '100%',
  marginBottom: 12,
  '& h1': {
    margin: 0,
    fontSize: 26,
    fontWeight: 650,
    letterSpacing: '-0.04em',
    lineHeight: 1.2,
    '@media (max-width: 960px)': { fontSize: 22 },
  },
})

const Stamp = styled('p')({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
  lineHeight: 1.35,
  flex: 'none',
  '& svg': { flex: 'none', color: tokens.textMuted },
})

export function BrandBar({ navOpen = false, onMenuClick }) {
  return (
    <Brand>
      <BrandStart>
        <Menu
          type="button"
          onClick={onMenuClick}
          aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={navOpen}
        >
          <Icon name="menu" />
        </Menu>
        <AppMark src={appLogo} alt="" />
        <div>
          <Product>Time Tracker</Product>
          <Tagline>Attendance and workforce hours</Tagline>
        </div>
      </BrandStart>
      <Logo src={companyLogo} alt="Technology Wisdom" />
    </Brand>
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
    [routes.roles]: 'Roles',
    [routes.employees]: 'Employees',
    [routes.notifications]: 'Notifications',
    [routes.attendance]: 'Attendance',
    [routes.unmarkedAttendance]: 'Unmarked Attendance',
    [routes.attendanceLog]: 'Attendance log',
    [routes.holidays]: 'Holidays',
    [routes.payroll]: 'Payroll',
  }[pathname]

  return (
    <PageHeader>
      <h1>{pageTitle ?? `${greetingForHour(now.getHours())}, ${firstName}`}</h1>
      <Stamp>
        <Icon name="calendar" size={15} />
        <span>{formatDashboardStamp(now)}</span>
      </Stamp>
    </PageHeader>
  )
}
