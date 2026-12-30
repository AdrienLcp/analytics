import { resolve } from 'node:path'

import {
  cloudflareTest,
  type D1Migration,
  readD1Migrations
} from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

declare module 'vitest' {
  export interface ProvidedContext {
    d1Migrations: D1Migration[]
  }
}

export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src')
    }
  },
  test: {
    include: ['src/**/*.test.ts'],
    provide: {
      d1Migrations: await readD1Migrations(
        resolve(import.meta.dirname, 'migrations')
      )
    },
    // workerd has no Temporal of its own: the Worker installs it first too.
    setupFiles: ['src/infrastructure/install-temporal.ts']
  }
})
