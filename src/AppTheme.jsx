import { CssBaseline, GlobalStyles } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { theme, tokens } from './theme'

const globalStyles = {
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body, #root': { height: '100%' },
  body: {
    margin: 0,
    fontFamily: tokens.font,
    fontSize: 14,
    lineHeight: 1.5,
    color: tokens.text,
    background: tokens.bg,
    colorScheme: 'light',
    WebkitFontSmoothing: 'antialiased',
  },
  'button, input, select': { font: 'inherit', color: 'inherit' },
  button: { cursor: 'pointer' },
  'h1, h2, h3, p': { margin: 0 },
  a: { color: 'inherit' },
  ':focus-visible': { outline: `2px solid ${tokens.brand}`, outlineOffset: 2 },
  '#root': { minHeight: '100%' },
}

export default function AppTheme({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={globalStyles} />
      {children}
    </ThemeProvider>
  )
}
