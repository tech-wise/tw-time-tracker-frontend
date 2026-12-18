export const appConfig = {
  name: 'TW Time Tracker',
  apiBaseUrl: (import.meta.env.VITE_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, ''),
}
