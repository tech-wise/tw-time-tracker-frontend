import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const usePolling = process.env.CHOKIDAR_USEPOLLING === 'true'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling,
      interval: usePolling ? 300 : undefined,
    },
  },
})
