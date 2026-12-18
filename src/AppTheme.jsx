import { CssBaseline, GlobalStyles } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { useMemo, useState } from 'react'
import { ColorModeContext } from './contexts/ColorModeContext'
import { getLocalStorageItem, setLocalStorageItem } from './services/storage'
import { createAppTheme, getModeStyles, tokens } from './theme'

const COLOR_MODE_KEY = 'tw.color-mode'

function globalStyles(mode) {
  return {
    '*, *::before, *::after': { boxSizing: 'border-box' },
    'html, body, #root': { height: '100%' },
    body: {
      ...getModeStyles(mode),
      margin: 0,
      fontFamily: tokens.font,
      fontSize: 14,
      lineHeight: 1.5,
      color: tokens.text,
      background: tokens.bg,
      WebkitFontSmoothing: 'antialiased',
    },
    'button, input, select': { font: 'inherit', color: 'inherit' },
    button: { cursor: 'pointer' },
    'h1, h2, h3, p': { margin: 0 },
    a: { color: 'inherit' },
    ':focus-visible': { outline: `2px solid ${tokens.brand}`, outlineOffset: 2 },
    '#root': { minHeight: '100%' },
  }
}

export default function AppTheme({ children }) {
  const [mode, setMode] = useState(() => (getLocalStorageItem(COLOR_MODE_KEY) === 'dark' ? 'dark' : 'light'))
  const theme = useMemo(() => createAppTheme(mode), [mode])
  const colorMode = useMemo(
    () => ({
      mode,
      toggleMode: () => {
        const nextMode = mode === 'light' ? 'dark' : 'light'
        setLocalStorageItem(COLOR_MODE_KEY, nextMode)
        setMode(nextMode)
      },
    }),
    [mode],
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={globalStyles(mode)} />
      <ColorModeContext.Provider value={colorMode}>{children}</ColorModeContext.Provider>
    </ThemeProvider>
  )
}
