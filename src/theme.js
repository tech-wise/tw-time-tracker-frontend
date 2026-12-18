import { createTheme } from '@mui/material/styles'

export const tokens = {
  brand: '#1460ac',
  brandDeep: '#0a3a72',
  brandRich: '#0c4d90',
  brandBright: '#1e94d2',
  brandCyan: '#32c4eb',
  brandForeground: 'var(--app-brand-foreground)',
  brandSoft: 'var(--app-brand-soft)',
  bg: 'var(--app-bg)',
  surface: 'var(--app-surface)',
  surfaceMuted: 'var(--app-surface-muted)',
  hover: 'var(--app-hover)',
  text: 'var(--app-text)',
  textSecondary: 'var(--app-text-secondary)',
  textMuted: 'var(--app-text-muted)',
  tooltipBg: 'var(--app-tooltip-bg)',
  tooltipText: 'var(--app-tooltip-text)',
  tooltipMuted: 'var(--app-tooltip-muted)',
  border: 'var(--app-border)',
  line: 'var(--app-line)',
  red: '#e11d48',
  redForeground: 'var(--app-red-foreground)',
  redSoft: 'var(--app-red-soft)',
  infoForeground: 'var(--app-info-foreground)',
  infoSoft: 'var(--app-info-soft)',
  neutralForeground: 'var(--app-neutral-foreground)',
  neutralSoft: 'var(--app-neutral-soft)',
  shadowSm: 'var(--app-shadow-sm)',
  shadowMd: 'var(--app-shadow-md)',
  font: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  hero: 'var(--app-hero)',
  chrome: 'var(--app-chrome)',
  nav: 'var(--app-nav)',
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

const modeColors = {
  light: {
    bg: '#eef3f8',
    surface: '#ffffff',
    surfaceMuted: '#f8fafc',
    hover: '#f7fafc',
    brandForeground: '#1460ac',
    text: '#122033',
    textSecondary: '#5c6b7e',
    textMuted: '#8b9aab',
    redForeground: '#e11d48',
    infoForeground: '#3b82f6',
    infoSoft: '#e8f1fe',
    neutralForeground: '#6b7280',
    neutralSoft: '#f3f4f6',
    tooltipBg: '#122033',
    tooltipText: '#ffffff',
    tooltipMuted: 'rgba(255, 255, 255, 0.78)',
    border: '#e3eaf2',
    line: '#e8eef5',
    brandSoft: '#e8f3fb',
    redSoft: '#fde8ec',
    nav: '#212732',
    shadowSm: '0 1px 2px rgba(20, 96, 172, 0.05), 0 8px 20px rgba(20, 96, 172, 0.06)',
    shadowMd: '0 18px 50px rgba(10, 58, 114, 0.16)',
    hero: [
      'radial-gradient(circle at 12% 8%, rgba(50, 196, 235, 0.45), transparent 26%)',
      'radial-gradient(circle at 90% 90%, rgba(30, 148, 210, 0.45), transparent 32%)',
      'linear-gradient(165deg, #0c4d90 0%, #1460ac 48%, #0a3a72 100%)',
    ].join(', '),
    chrome: [
      'radial-gradient(ellipse 36% 220% at 100% 50%, rgba(50, 196, 235, 0.55), transparent 72%)',
      'linear-gradient(90deg, #1460ac 0%, #1460ac 58%, #1e94d2 100%)',
    ].join(', '),
  },
  dark: {
    bg: '#121a24',
    surface: '#1c2734',
    surfaceMuted: '#202c39',
    hover: '#283747',
    brandForeground: '#8bd3ff',
    text: '#e8eef5',
    textSecondary: '#b0bdcb',
    textMuted: '#8c9aaa',
    redForeground: '#fda4af',
    infoForeground: '#7dd3fc',
    infoSoft: '#173247',
    neutralForeground: '#cbd5e1',
    neutralSoft: '#2c3948',
    tooltipBg: '#2c3948',
    tooltipText: '#e8eef5',
    tooltipMuted: '#b0bdcb',
    border: '#354353',
    line: '#2c3948',
    brandSoft: 'rgba(50, 160, 220, 0.16)',
    redSoft: 'rgba(225, 29, 72, 0.18)',
    nav: '#161e29',
    shadowSm: '0 1px 2px rgba(0, 0, 0, 0.2), 0 8px 20px rgba(0, 0, 0, 0.14)',
    shadowMd: '0 18px 50px rgba(0, 0, 0, 0.4)',
    hero: [
      'radial-gradient(circle at 12% 8%, rgba(50, 196, 235, 0.26), transparent 26%)',
      'radial-gradient(circle at 90% 90%, rgba(30, 148, 210, 0.25), transparent 32%)',
      'linear-gradient(165deg, #0c3156 0%, #103e6d 48%, #0a2948 100%)',
    ].join(', '),
    chrome: [
      'radial-gradient(ellipse 36% 220% at 100% 50%, rgba(50, 196, 235, 0.35), transparent 72%)',
      'linear-gradient(90deg, #102d4c 0%, #12385e 58%, #145282 100%)',
    ].join(', '),
  },
}

const statusColors = {
  light: {
    'full-onsite': { background: '#dcfce7', color: '#15803d' },
    'half-onsite': { background: '#fef3c7', color: '#b45309' },
    'half-wfh': { background: '#e0f2fe', color: '#0369a1' },
    'full-wfh': { background: '#e8f3fb', color: '#1460ac' },
    leave: { background: '#fde8ec', color: '#e11d48' },
    'half-onsite-half-wfh': { background: '#ffedd5', color: '#c2410c' },
    neutral: { background: '#f3f4f6', color: '#6b7280' },
  },
  dark: {
    'full-onsite': { background: '#16352b', color: '#86efac' },
    'half-onsite': { background: '#3a2d16', color: '#fcd34d' },
    'half-wfh': { background: '#173247', color: '#7dd3fc' },
    'full-wfh': { background: '#173247', color: '#7dd3fc' },
    leave: { background: '#3d202b', color: '#fda4af' },
    'half-onsite-half-wfh': { background: '#402719', color: '#fdba74' },
    neutral: { background: '#2c3948', color: '#cbd5e1' },
  },
}

export function getModeStyles(mode) {
  const colors = modeColors[mode]
  const statuses = Object.fromEntries(
    Object.entries(statusColors[mode]).flatMap(([name, { background, color }]) => [
      [`--app-status-${name}-bg`, background],
      [`--app-status-${name}-color`, color],
    ]),
  )
  return {
    ...statuses,
    '--app-bg': colors.bg,
    '--app-surface': colors.surface,
    '--app-surface-muted': colors.surfaceMuted,
    '--app-hover': colors.hover,
    '--app-brand-foreground': colors.brandForeground,
    '--app-text': colors.text,
    '--app-text-secondary': colors.textSecondary,
    '--app-text-muted': colors.textMuted,
    '--app-red-foreground': colors.redForeground,
    '--app-info-foreground': colors.infoForeground,
    '--app-info-soft': colors.infoSoft,
    '--app-neutral-foreground': colors.neutralForeground,
    '--app-neutral-soft': colors.neutralSoft,
    '--app-tooltip-bg': colors.tooltipBg,
    '--app-tooltip-text': colors.tooltipText,
    '--app-tooltip-muted': colors.tooltipMuted,
    '--app-border': colors.border,
    '--app-line': colors.line,
    '--app-brand-soft': colors.brandSoft,
    '--app-red-soft': colors.redSoft,
    '--app-nav': colors.nav,
    '--app-shadow-sm': colors.shadowSm,
    '--app-shadow-md': colors.shadowMd,
    '--app-hero': colors.hero,
    '--app-chrome': colors.chrome,
    colorScheme: mode,
  }
}

export function createAppTheme(mode) {
  const colors = modeColors[mode]
  return createTheme({
    palette: {
      mode,
      primary: { main: tokens.brand, dark: tokens.brandDeep, light: tokens.brandBright, contrastText: '#fff' },
      error: { main: tokens.red },
      text: { primary: colors.text, secondary: colors.textSecondary },
      background: { default: colors.bg, paper: colors.surface },
      divider: colors.border,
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
          body: { backgroundColor: colors.bg },
        },
      },
    },
  })
}
