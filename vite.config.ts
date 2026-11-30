import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Build-tool config ONLY. Test config lives in vitest.config.ts on purpose — see the
// comment at the top of that file. https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Fail instead of silently moving to another port, so Playwright's `webServer`
    // baseURL and this port can never disagree.
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
})
