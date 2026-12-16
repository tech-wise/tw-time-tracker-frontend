import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import AppTheme from './AppTheme'
import { queryClient } from './services/api/queryClient'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppTheme>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </AppTheme>
  </StrictMode>,
)
