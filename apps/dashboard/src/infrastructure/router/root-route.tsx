import { AriaRouterProvider, useSlowNavigation } from '@adrienlcp/react-router'
import type React from 'react'
import { ViewTransition } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'

import { RouteSkeleton } from '@/infrastructure/router/route-skeleton'
import { SCROLL_POSITIONS_KEY } from '@/infrastructure/storage/session-storage-keys'
import { AppShell } from '@/presentation/app-shell'

import './root-route.sass'

/**
 * The page and, once a wait outlasts a beat, the skeleton of the screen it
 * leads to, laid over it. Both sit in one view transition, so the loaded
 * screen cross-fades out of the skeleton: as a new page when the path
 * changes, as an update when only the query does. The skeleton arriving
 * plays no transition, it fades in on its own: a transition would hold the
 * landing back until it ends.
 */
export const RootRoute: React.FC = () => {
  const { pathname } = useLocation()
  const slowLocation = useSlowNavigation({ withReload: true })

  return (
    <AriaRouterProvider>
      <AppShell>
        <ViewTransition
          default='none'
          enter='fade-reveal'
          exit='fade-leave'
          key={pathname}
          update={slowLocation === null ? 'auto' : 'none'}
        >
          <div className='route-stage'>
            <Outlet />
            {slowLocation === null ? null : (
              <div className='route-pending'>
                <RouteSkeleton location={slowLocation} />
              </div>
            )}
          </div>
        </ViewTransition>
      </AppShell>
      <ScrollRestoration storageKey={SCROLL_POSITIONS_KEY} />
    </AriaRouterProvider>
  )
}
