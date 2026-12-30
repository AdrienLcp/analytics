import { bindings, defineConfig, triggers } from 'cf/config'

import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*']
    },
    compatibilityDate: '2026-11-05',
    domains: ['analytics.adrienlcp.com'],
    entrypoint,
    env: {
      DB: bindings.d1({
        id: 'b2670059-e5c6-4685-8003-d484cbb38cef',
        name: 'analytics'
      })
    },
    name: 'analytics',
    // Invocation logs record every request's headers, the IP address among them.
    observability: { enabled: true, logs: { invocationLogs: false } },
    triggers: [triggers.scheduled({ schedule: '17 3 * * *' })],
    workersDev: false
  }
})
