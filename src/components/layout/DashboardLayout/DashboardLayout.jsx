import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { tokens } from '../../../theme'
import Header, { BrandBar } from '../Header'
import Sidebar from '../Sidebar'

const Shell = styled('div')({
  '--topbar-height': '76px',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  '@supports (height: 100dvh)': { height: '100dvh' },
  overflow: 'hidden',
  background: tokens.bg,
  '@media (max-width: 960px)': { '--topbar-height': '68px' },
})

const Chrome = styled('div')({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: 'var(--topbar-height, 76px)',
  zIndex: 0,
  pointerEvents: 'none',
  background: tokens.chrome,
})

const Body = styled('div')({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  flex: 1,
  minHeight: 0,
  minWidth: 0,
})

const Main = styled('div')({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  minWidth: 0,
  minHeight: 0,
  overflow: 'auto',
  padding: '14px 18px 20px 16px',
  background: tokens.bg,
  '@media (max-width: 960px)': { padding: 12 },
})

const Content = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Top = styled('div')({
  position: 'relative',
  zIndex: 1,
  flex: 'none',
})

export default function DashboardLayout() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <Shell>
      <Chrome aria-hidden="true" />
      <Top>
        <BrandBar navOpen={navOpen} onMenuClick={() => setNavOpen((open) => !open)} />
      </Top>
      <Body>
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <Main>
          <Header />
          <Content>
            <Outlet />
          </Content>
        </Main>
      </Body>
    </Shell>
  )
}
