import { useCallback, useState } from 'react'
import DispatchProvider from './components/common/DispatchDialog/DispatchProvider'
import SplashScreen from './components/common/SplashScreen/SplashScreen'
import { AuthProvider } from './contexts/AuthProvider'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  const [splashDone, setSplashDone] = useState(false)
  const finishSplash = useCallback(() => setSplashDone(true), [])

  return (
    <DispatchProvider>
      <AuthProvider>
        <AppRoutes />
        {splashDone ? null : <SplashScreen onDone={finishSplash} />}
      </AuthProvider>
    </DispatchProvider>
  )
}
