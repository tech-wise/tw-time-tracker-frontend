import { useCallback, useState } from 'react'
import SplashScreen from './components/common/SplashScreen/SplashScreen'
import { AuthProvider } from './contexts/AuthProvider'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  const [splashDone, setSplashDone] = useState(false)
  const finishSplash = useCallback(() => setSplashDone(true), [])

  return (
    <AuthProvider>
      <AppRoutes />
      {splashDone ? null : <SplashScreen onDone={finishSplash} />}
    </AuthProvider>
  )
}
