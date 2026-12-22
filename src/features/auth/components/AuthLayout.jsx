import { styled } from '@mui/material/styles'
import logo from '../../../assets/images/tw_logo.svg'
import logoOnLight from '../../../assets/images/tw_logo_on_light.svg'
import Icon from '../../../components/common/Icon'
import { useColorMode } from '../../../contexts/ColorModeContext'
import { tokens } from '../../../theme'

const highlights = [
  {
    icon: 'users',
    title: 'Who is in',
    text: 'Present, absent, and day-off counts for every Technology Wisdom team.',
  },
  {
    icon: 'calendar',
    title: 'The working week',
    text: 'Track hours, overtime and work-from-home days in one place.',
  },
  {
    icon: 'bell',
    title: 'Daily activity',
    text: 'See when people arrive and leave, how long they work on average and how often they’re on time.',
  },
]

const Page = styled('main')({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  minHeight: '100%',
  background: tokens.bg,
  '@media (max-width: 980px)': {
    gridTemplateColumns: '1fr',
    background: tokens.bg,
  },
})

const Hero = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: 32,
  padding: '48px 64px',
  color: '#fff',
  background: tokens.hero,
  '@media (max-width: 980px)': { display: 'none' },
})

const Logo = styled('img')({
  width: 'min(340px, 100%)',
  height: 'auto',
})

const Copy = styled('div')({
  '& h1': {
    maxWidth: 540,
    fontSize: 42,
    lineHeight: 1.08,
    letterSpacing: '-0.045em',
    fontWeight: 650,
    '@media (max-width: 980px)': { fontSize: 32 },
  },
})

const Highlights = styled('ul')({
  display: 'grid',
  gap: 12,
  maxWidth: 520,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& li': {
    display: 'grid',
    gridTemplateColumns: '42px minmax(0, 1fr)',
    gap: 12,
    alignItems: 'center',
    padding: '14px 16px',
    border: '1px solid rgba(255, 255, 255, 0.16)',
    borderRadius: 16,
    background: 'rgba(255, 255, 255, 0.1)',
  },
  '& strong, & span span': { display: 'block' },
  '& strong': { fontSize: 14, fontWeight: 650 },
  '& span span': { marginTop: 2, color: 'rgba(255, 255, 255, 0.78)', fontSize: 13, lineHeight: 1.45 },
  '@media (max-width: 980px)': { display: 'none' },
})

const IconMark = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 42,
  height: 42,
  borderRadius: 12,
  background: 'color-mix(in srgb, #32c4eb 28%, transparent)',
  color: '#fff',
})

const Aside = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 20,
  padding: 48,
  '@media (max-width: 980px)': {
    minHeight: '100%',
    padding: '28px 20px',
    background: tokens.bg,
  },
})

const MobileLogo = styled('img')({
  display: 'none',
  '@media (max-width: 980px)': {
    display: 'block',
    width: 'min(240px, 70%)',
    height: 'auto',
  },
})

const Panel = styled('div')({
  width: 'min(100%, 420px)',
  padding: '36px 32px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 24,
  boxShadow: tokens.shadowSm,
  '@media (max-width: 980px)': { padding: '24px 20px 28px' },
})

export default function AuthLayout({ children }) {
  const { mode } = useColorMode()

  return (
    <Page>
      <Hero>
        <Logo src={logo} alt="Technology Wisdom" />
        <Copy>
          <h1>Track every employee’s workday from check-in to check-out</h1>
        </Copy>
        <Highlights>
          {highlights.map((item) => (
            <li key={item.title}>
              <IconMark aria-hidden="true">
                <Icon name={item.icon} size={18} />
              </IconMark>
              <span>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </span>
            </li>
          ))}
        </Highlights>
      </Hero>
      <Aside>
        <MobileLogo src={mode === 'dark' ? logo : logoOnLight} alt="Technology Wisdom" />
        <Panel>{children}</Panel>
      </Aside>
    </Page>
  )
}
