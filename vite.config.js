import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [reactRouter()],
  build: {
    // three.js is one large, lazily loaded chunk by design.
    chunkSizeWarningLimit: 800,
  },
})
