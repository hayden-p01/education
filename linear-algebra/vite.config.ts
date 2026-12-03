/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { pyodidePlugin } from './scripts/pyodidePlugin.ts'
import { readingTimePlugin } from './scripts/readingTime.ts'

// Deploy base. "/" for Vercel/Netlify/root hosting.
// For GitHub Pages project sites build with:  VITE_BASE=/linear-algebra/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), readingTimePlugin(), pyodidePlugin()],
  build: {
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
})
