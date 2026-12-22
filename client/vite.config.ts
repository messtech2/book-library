import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],

  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Keep Vitest's default excludes (node_modules, dist, ...) and skip Playwright specs
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
  server: {
    proxy: {
      '/api': 'http://server:4000',
    },
    
  },
})
