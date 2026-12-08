import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // three.js is lazy-loaded into its own chunk for the hero; it is expected to be large.
  build: { chunkSizeWarningLimit: 600 },
})
