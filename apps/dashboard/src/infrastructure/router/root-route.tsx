import type React from 'react'
import { ViewTransition } from 'react'
import {
  type NavigateOptions,
  Outlet,
  ScrollRestoration,
  useHref,
  useLocation,
  useNavigate
} from 'react-router'

import { usePendingLocation } from '@/infrastructure/router/navigation'
import { RouteSkeleton } from '@/infrastructure/router/route-skeleton'
import { SCROLL_POSITIONS_KEY } from '@/infrastructure/storage/session-storage-keys'
import { AppShell } from '@/presentation/app-shell'
import { RouterProvider } from '@/presentation/components/router-provider'

import './root-route.sass'

declare module 'react-aria-components' {
  interface RouterConfig {
    routerOptions: NavigateOptions
  }
}

/** react-router resolves every href against the route; an external one stays as written. */
const useRouterHref = (href: string): string => {
  const routeHref = useHref(href)

  return URL.canParse(href) ? href : routeHref
}

/** Handed to `RouterProvider` from module scope: the React Compiler skips a component that passes a hook as a value. */
const hrefResolution = { useHref: useRouterHref }

/**
 * A navigation superseded by the next one rejects with `AbortError`: expected
 * control flow when the period is switched twice in a row, not a failure.
 */
const ignoreSupersededNavigation = (error: unknown): void => {
  if (error instanceof Error && error.name === 'AbortError') return

  throw error
}

/**
 * The page and, while a wait runs, the skeleton of the screen it leads to,
 * laid over it once the wait outlasts a beat. Both sit in one view
 * transition, so the loaded screen cross-fades out of the skeleton: as a
 * new page when the path changes, as an update when only the query does.
 * A wait starting plays no transition: it would hold the next commit back
 * until it ends, and a fast answer would then outlast the beat.
 */
export const RootRoute: React.FC = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const pendingLocation = usePendingLocation()

  return (
    <RouterProvider
      navigate={(path, options) => {
        void Promise.resolve(navigate(path, options)).catch(
          ignoreSupersededNavigation
        )
      }}
      {...hrefResolution}
    >
      <AppShell>
        <ViewTransition
          default='none'
          enter='auto'
          exit='auto'
          key={pathname}
          update={pendingLocation === null ? 'auto' : 'none'}
        >
          <div className='route-stage'>
            <Outlet />
            {pendingLocation === null ? null : (
              <div className='route-pending'>
                <RouteSkeleton location={pendingLocation} />
              </div>
            )}
          </div>
        </ViewTransition>
      </AppShell>
      <ScrollRestoration storageKey={SCROLL_POSITIONS_KEY} />
    </RouterProvider>
  )
}
