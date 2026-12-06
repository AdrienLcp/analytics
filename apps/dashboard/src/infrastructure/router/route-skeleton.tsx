import type React from 'react'
import { ViewTransition } from 'react'
import { type Location, matchPath, useLocation } from 'react-router'

import { isSiteId } from '@analytics/protocol/site-ids'

import { LegalPageSkeleton } from '@/features/legal/legal-page-skeleton'
import { SiteStatsPageSkeleton } from '@/features/site-stats/site-stats-page-skeleton'
import {
  DEFAULT_SITE,
  paths,
  periodInSearch
} from '@/infrastructure/router/navigation'
import { AppShell } from '@/presentation/app-shell'
import { Main } from '@/presentation/components/main'

type RouteSkeletonProps = {
  /** Where the wait leads: the skeleton drawn is that screen's. */
  location: Pick<Location, 'pathname' | 'search'>
}

/** The skeleton of the screen an address opens, or nothing when that screen never waits. */
export const RouteSkeleton: React.FC<RouteSkeletonProps> = ({ location }) => {
  if (matchPath(paths.legal, location.pathname) !== null) {
    return <LegalPageSkeleton />
  }

  // The bare address opens the first site.
  const site =
    location.pathname === paths.root
      ? DEFAULT_SITE
      : matchPath(paths.site, location.pathname)?.params.site

  return site !== undefined && isSiteId(site) ? (
    <SiteStatsPageSkeleton
      period={periodInSearch(new URLSearchParams(location.search))}
      site={site}
    />
  ) : null
}

/**
 * A cold load: the shell already set, the page to come drawn in its place.
 * The view transition sits outside the shell, before any element, so React
 * plays its exit as the loaded app replaces it: the skeleton cross-fades into
 * the page rather than cutting to it.
 */
export const RouteFallback: React.FC = () => {
  const location = useLocation()

  return (
    <ViewTransition default='none' exit='fade-leave'>
      <AppShell>
        <Main className='route-fallback'>
          <RouteSkeleton location={location} />
        </Main>
      </AppShell>
    </ViewTransition>
  )
}
