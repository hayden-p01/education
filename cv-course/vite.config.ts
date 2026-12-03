/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readingTimePlugin } from './scripts/readingTime.ts'

// Deploy base. "/" for Vercel/Netlify/root hosting.
// For GitHub Pages project sites build with:  VITE_BASE=/cv-course/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), readingTimePlugin()],
  build: {
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: 'jsdom',
    // the simulation widgets (collapse sandbox, RAFT toy, two-moons lab) need more than 5 s when the full suite runs in parallel
    testTimeout: 20000,
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
})
