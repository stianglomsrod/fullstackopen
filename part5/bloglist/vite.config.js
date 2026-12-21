import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './testSetup.js'
  },
  server: {
    host: '127.0.0.1',
    port: 5174,
    proxy: {
      '/api': mode === 'test' ? 'http://127.0.0.1:3004' : 'http://127.0.0.1:3003'
    }
  }
}))
