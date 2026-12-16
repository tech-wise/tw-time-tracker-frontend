import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { tokens } from '../../../theme'
import Header, { BrandBar } from '../Header'
import Sidebar from '../Sidebar'

const Shell = styled('div')({
  '--topbar-height': '76px',
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  '@supports (height: 100dvh)': { height: '100dvh' },
  overflow: 'hidden',
  background: tokens.bg,
  '@media (max-width: 960px)': { '--topbar-height': '68px' },
})

const Body = styled('div')({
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
  padding: '22px 28px 32px 24px',
  '@media (max-width: 960px)': { padding: 16 },
})

const Content = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

export default function DashboardLayout() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <Shell>
      <BrandBar onMenuClick={() => setNavOpen(true)} />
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
