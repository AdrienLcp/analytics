import {
  applyD1Migrations,
  createExecutionContext,
  createScheduledController,
  reset,
  waitOnExecutionContext
} from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { inject } from 'vitest'

import type { PageViewBeacon } from '@analytics/protocol/page-view'
import type { WebVitalsBeacon } from '@analytics/protocol/web-vitals'

import worker from '@/index'
import { toDate } from '@/infrastructure/dates'

const WORKER_ORIGIN = 'https://analytics.adrienlcp.com'
export const PORTFOLIO_ORIGIN = 'https://adrienlcp.com'
export const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'

export const aBeacon = (
  overrides: Partial<PageViewBeacon> = {}
): PageViewBeacon => ({
  isAutomated: false,
  locale: 'fr-FR',
  path: '/',
  referrer: null,
  site: 'portfolio',
  theme: 'dark',
  viewKey: crypto.randomUUID(),
  viewportWidth: 1440,
  ...overrides
})

export const aWebVitalsBeacon = (
  overrides: Partial<WebVitalsBeacon> = {}
): WebVitalsBeacon => ({
  cls: 0.02,
  inp: 120,
  lcp: 1800,
  path: '/',
  site: 'portfolio',
  viewportWidth: 1440,
  ...overrides
})

type ApiRequestInit = {
  body?: string
  headers?: Record<string, string>
  method?: 'GET' | 'POST'
}

type BeaconSender = { origin?: string; userAgent?: string }

/**
 * The Worker as `cloudflare.config.ts` declares it, over a local D1 that `reset()`
 * recreates empty: the SQL runs exactly as Cloudflare runs it, and no test
 * sees another's page views.
 */
export const createApiHarness = () => {
  const resetDatabase = async () => {
    await reset()
    await applyD1Migrations(env.DB, inject('d1Migrations'))
  }

  const request = (path: string, init?: ApiRequestInit) =>
    exports.default.fetch(new URL(path, WORKER_ORIGIN), init)

  const postBeacon = (
    path: string,
    beacon: unknown,
    {
      origin = PORTFOLIO_ORIGIN,
      userAgent = BROWSER_USER_AGENT
    }: BeaconSender = {}
  ) =>
    request(path, {
      body: JSON.stringify(beacon),
      headers: {
        'Content-Type': 'text/plain;charset=UTF-8',
        Origin: origin,
        'User-Agent': userAgent
      },
      method: 'POST'
    })

  const sendBeacon = (beacon: unknown, sender?: BeaconSender) =>
    postBeacon('/api/collect', beacon, sender)

  const sendEngagement = (beacon: unknown, sender?: BeaconSender) =>
    postBeacon('/api/engagement', beacon, sender)

  /** A page view someone then touched or left: what a person's visit sends. */
  const sendEngagedBeacon = async (
    beacon: PageViewBeacon,
    sender?: BeaconSender
  ) => {
    const collected = await sendBeacon(beacon, sender)
    await sendEngagement({ site: beacon.site, viewKey: beacon.viewKey }, sender)
    return collected
  }

  const sendWebVitals = (beacon: unknown, sender?: BeaconSender) =>
    postBeacon('/api/vitals', beacon, sender)

  /** Runs the Worker's Cron Trigger as if Cloudflare had scheduled it for `scheduledTime`; a failed run throws. */
  const runCron = async (scheduledTime: Temporal.Instant) => {
    const context = createExecutionContext()
    await worker.scheduled(
      createScheduledController({
        cron: '17 3 * * *',
        scheduledTime: toDate(scheduledTime)
      }),
      env,
      context
    )
    await waitOnExecutionContext(context)
  }

  return {
    request,
    resetDatabase,
    runCron,
    sendBeacon,
    sendEngagedBeacon,
    sendEngagement,
    sendWebVitals
  }
}
