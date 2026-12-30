import { resolve } from 'node:path'

import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

import { WORKER_DEV_PORT } from './dev-port.ts'

/** The Worker, served with `public/`, where the dashboard and the tracker build first. */
export default defineConfig({
  plugins: [cloudflare()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src')
    }
  },
  server: {
    port: WORKER_DEV_PORT,
    strictPort: true
  }
})
