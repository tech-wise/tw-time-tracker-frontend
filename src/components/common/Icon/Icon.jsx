const glyphs = {
  dashboard: () => (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
    </>
  ),
  bell: () => (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 7 2.5 7 2.5 9h-17C3.5 16 6 16 6 9" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  building: () => (
    <>
      <path d="M4.5 20.5h15" />
      <path d="M6.5 20.5V5.8A1.5 1.5 0 0 1 8 4.3h8a1.5 1.5 0 0 1 1.5 1.5v14.7" />
      <path d="M10 8.5h.01M14 8.5h.01M10 12h.01M14 12h.01M10 15.5h.01M14 15.5h.01" />
    </>
  ),
  folder: () => (
    <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-10Z" />
  ),
  user: () => (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c1.4-2.8 3.7-4.2 6.5-4.2s5.1 1.4 6.5 4.2" />
    </>
  ),
  users: () => (
    <>
      <circle cx="9" cy="9" r="2.6" />
      <path d="M4.8 18c1-2.2 2.6-3.3 4.2-3.3 1.6 0 3.2 1.1 4.2 3.3" />
      <circle cx="16" cy="9.2" r="2.2" />
      <path d="M15 14.8c1.3-.5 2.6-.4 4 .8 1 .9 1.6 2 1.9 3.2" />
    </>
  ),
  calendar: () => (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M3.5 9.5h17" />
    </>
  ),
  coffee: () => (
    <>
      <path d="M5 8.5h10v6.2a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8.5Z" />
      <path d="M15 10h1.8a2.2 2.2 0 0 1 0 4.4H15" />
      <path d="M7 4.8c.4.7.4 1.3 0 2M10 4.8c.4.7.4 1.3 0 2" />
    </>
  ),
  file: () => (
    <>
      <path d="M7 3.5h6l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" />
      <path d="M13 3.8V9h5" />
    </>
  ),
  settings: () => (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.8l1.6 1.6M17.6 15.6l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.2l1.6-1.6M17.6 8.4l1.6-1.6" />
    </>
  ),
  help: () => (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.5 9.4a2.5 2.5 0 1 1 3.3 2.4c-.7.3-1.3.9-1.3 1.7V14" />
      <path d="M12 17.2h.01" />
    </>
  ),
  mail: () => (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7 7.5 6L19.5 7" />
    </>
  ),
  logout: () => (
    <>
      <path d="M10 6.5H7.5A1.5 1.5 0 0 0 6 8v8a1.5 1.5 0 0 0 1.5 1.5H10" />
      <path d="M13 16.5 17.5 12 13 7.5" />
      <path d="M17.5 12H10" />
    </>
  ),
  search: () => (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m15.5 15.5 4 4" />
    </>
  ),
  'chevron-down': () => <path d="m6 9 6 6 6-6" />,
  'chevron-left': () => <path d="m14 6-6 6 6 6" />,
  'chevron-right': () => <path d="m10 6 6 6-6 6" />,
  device: () => (
    <>
      <rect x="6" y="3.5" width="12" height="17" rx="2" />
      <path d="M11 17.5h2" />
    </>
  ),
  sparkles: () => (
    <>
      <path d="M12 3.5 13.4 8.6 18.5 10 13.4 11.4 12 16.5 10.6 11.4 5.5 10 10.6 8.6 12 3.5Z" />
      <path d="M18 15.5 18.6 17.4 20.5 18 18.6 18.6 18 20.5 17.4 18.6 15.5 18 17.4 17.4 18 15.5Z" />
    </>
  ),
  close: () => (
    <>
      <path d="M6 6 18 18" />
      <path d="M18 6 6 18" />
    </>
  ),
  edit: () => (
    <>
      <path d="M4.5 16.8 5.2 13 14.2 4a1.8 1.8 0 0 1 2.6 2.6L7.8 15.6 4.5 16.8Z" />
      <path d="m12.8 5.4 2.6 2.6" />
    </>
  ),
  trash: () => (
    <>
      <path d="M5 7.5h14" />
      <path d="M9.5 7.4V5.8A1.3 1.3 0 0 1 10.8 4.5h2.4a1.3 1.3 0 0 1 1.3 1.3v1.6" />
      <path d="M7.2 7.5 8 19a1.5 1.5 0 0 0 1.5 1.3h5a1.5 1.5 0 0 0 1.5-1.3l.8-11.5" />
      <path d="M10.5 11v6M13.5 11v6" />
    </>
  ),
  filter: () => <path d="M4 6h16l-6 7.2V19l-4-2v-3.8L4 6Z" />,
  download: () => (
    <>
      <path d="M12 4.5v10" />
      <path d="m8 11 4 4 4-4" />
      <path d="M5.5 19.5h13" />
    </>
  ),
  refresh: () => (
    <>
      <path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4" />
      <path d="M17.2 4.8v3.4h-3.4" />
      <path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4" />
      <path d="M6.8 19.2v-3.4h3.4" />
    </>
  ),
  'arrow-in': () => (
    <>
      <path d="M8 7v5h5" />
      <path d="M13 7 8 12" />
      <path d="M15 7h2.5A1.5 1.5 0 0 1 19 8.5v9A1.5 1.5 0 0 1 17.5 19h-9A1.5 1.5 0 0 1 7 17.5V15" />
    </>
  ),
  'arrow-out': () => (
    <>
      <path d="M14 10h5V5" />
      <path d="m19 5-6 6" />
      <path d="M16 13.5v4a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 17.5v-9A1.5 1.5 0 0 1 5.5 7H9.5" />
    </>
  ),
  bolt: () => <path d="M13 3.5 6.5 13H12l-1 7.5 6.5-9.5H12l1-7.5Z" />,
  menu: () => (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  check: () => <path d="m5.5 12.5 4 4 9-9" />,
  alert: () => (
    <>
      <path d="M12 8v5" />
      <path d="M12 16.2h.01" />
    </>
  ),
  info: () => (
    <>
      <path d="M12 11v5.2" />
      <path d="M12 8h.01" />
    </>
  ),
  hash: () => (
    <>
      <path d="M9 4.5 7.5 19.5" />
      <path d="m16.5 4.5-1.5 15" />
      <path d="M5 9.5h14" />
      <path d="M4.5 14.5h14" />
    </>
  ),
  shield: () => (
    <path d="M12 3.5 19 6.2v5.3c0 4.2-2.8 7.2-7 8.9-4.2-1.7-7-4.7-7-8.9V6.2L12 3.5Z" />
  ),
  lock: () => (
    <>
      <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
}

export default function Icon({ name, size = 18 }) {
  const Glyph = glyphs[name]
  if (!Glyph) return null

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <Glyph />
    </svg>
  )
}
