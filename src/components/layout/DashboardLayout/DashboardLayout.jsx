import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from '../Header'
import Sidebar from '../Sidebar'
import styles from './DashboardLayout.module.css'

export default function DashboardLayout() {
  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className={styles.shell}>
      <Sidebar
        query={query}
        onQueryChange={setQuery}
        open={navOpen}
        onClose={() => setNavOpen(false)}
      />
      <div className={styles.main}>
        <Header onMenuClick={() => setNavOpen(true)} />
        <div className={styles.content}>
          <Outlet context={{ query }} />
        </div>
      </div>
    </div>
  )
}
