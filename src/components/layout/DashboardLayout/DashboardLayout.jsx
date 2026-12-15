import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header, { BrandBar } from '../Header'
import Sidebar from '../Sidebar'
import styles from './DashboardLayout.module.css'

export default function DashboardLayout() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className={styles.shell}>
      <BrandBar onMenuClick={() => setNavOpen(true)} />
      <div className={styles.body}>
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <div className={styles.main}>
          <Header />
          <div className={styles.content}>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
