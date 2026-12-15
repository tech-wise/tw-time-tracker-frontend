import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const usePolling = process.env.CHOKIDAR_USEPOLLING === 'true'
const apiProxyTarget = process.env.API_PROXY_TARGET || 'http://127.0.0.1:3000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling,
      interval: usePolling ? 300 : undefined,
    },
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
})
