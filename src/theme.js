import { createTheme } from '@mui/material/styles'

export const tokens = {
  brand: '#1460ac',
  brandDeep: '#0a3a72',
  brandRich: '#0c4d90',
  brandBright: '#1e94d2',
  brandCyan: '#32c4eb',
  brandSoft: '#e8f3fb',
  bg: '#eef3f8',
  surface: '#ffffff',
  text: '#122033',
  textSecondary: '#5c6b7e',
  textMuted: '#8b9aab',
  border: '#e3eaf2',
  line: '#e8eef5',
  red: '#e11d48',
  redSoft: '#fde8ec',
  shadowSm: '0 1px 2px rgba(20, 96, 172, 0.05), 0 8px 20px rgba(20, 96, 172, 0.06)',
  shadowMd: '0 18px 50px rgba(10, 58, 114, 0.16)',
  font: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  hero: [
    'radial-gradient(circle at 12% 8%, rgba(50, 196, 235, 0.45), transparent 26%)',
    'radial-gradient(circle at 90% 90%, rgba(30, 148, 210, 0.45), transparent 32%)',
    'linear-gradient(165deg, #0c4d90 0%, #1460ac 48%, #0a3a72 100%)',
  ].join(', '),
  // Top header wash (blue). Sidebar uses `nav` so the two stay distinct.
  chrome: [
    'radial-gradient(ellipse 36% 220% at 100% 50%, rgba(50, 196, 235, 0.55), transparent 72%)',
    'linear-gradient(90deg, #1460ac 0%, #1460ac 58%, #1e94d2 100%)',
  ].join(', '),
  brandBar: [
    'radial-gradient(ellipse 36% 220% at 100% 50%, rgba(50, 196, 235, 0.95), transparent 72%)',
    'linear-gradient(90deg, #1460ac 0%, #1460ac 58%, #1e94d2 100%)',
  ].join(', '),
  // Dark gray sidebar / mobile drawer (solid so it matches on every screen size).
  nav: '#212732',
  /** Vertical spacing between stacked form fields (label+control groups). */
  fieldGap: 12,
}

export const avatarTones = {
  purple: { background: '#efe7ff', color: '#7c3aed' },
  violet: { background: '#f3e8ff', color: '#7e22ce' },
  blue: { background: '#e0f2fe', color: '#0284c7' },
  pink: { background: '#fce7f3', color: '#db2777' },
  lavender: { background: '#ede9fe', color: '#6d28d9' },
  green: { background: '#dcfce7', color: '#15803d' },
  lime: { background: '#ecfccb', color: '#4d7c0f' },
  mint: { background: '#d1fae5', color: '#047857' },
  cyan: { background: '#cffafe', color: '#0e7490' },
}

export const theme = createTheme({
  palette: {
    primary: { main: tokens.brand, dark: tokens.brandDeep, light: tokens.brandBright, contrastText: '#fff' },
    error: { main: tokens.red },
    text: { primary: tokens.text, secondary: tokens.textSecondary },
    background: { default: tokens.bg, paper: tokens.surface },
    divider: tokens.border,
  },
  typography: {
    fontFamily: tokens.font,
    fontSize: 14,
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: { textTransform: 'none', boxShadow: 'none' },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tokens.bg },
      },
    },
  },
})
