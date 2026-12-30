import { reloadPage } from '@adrienlcp/browser'
import type React from 'react'

import { reportRenderFailure } from '@/infrastructure/diagnostics'
import {
  DEFAULT_SITE,
  sitePathFor,
  useRouteFailure
} from '@/infrastructure/router/navigation'
import { Button } from '@/presentation/components/button'
import { Link } from '@/presentation/components/link'
import { Main } from '@/presentation/components/main'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { AppShell } from './app-shell'

import './error-screen.sass'

/**
 * The root route's boundary: a render that throws lands here instead of on a
 * white page. Reload rather than retry, because the likeliest cause is a lazy
 * chunk a redeploy removed under an open tab, and retrying asks for it again.
 * A page that breaks again after it leaves the link to the default plate.
 */
export const ErrorScreen: React.FC = () => {
  const translate = useTranslate()
  const failure = useRouteFailure()

  reportRenderFailure(failure)

  return (
    <AppShell>
      <Main className='error-screen'>
        <h1>{translate('error.screen.title')}</h1>
        <p>{translate('error.screen.description')}</p>
        <div className='ways-out'>
          <Button className='way-out' onPress={reloadPage}>
            {translate('error.screen.reload')}
          </Button>
          <Link className='way-out' href={sitePathFor({ site: DEFAULT_SITE })}>
            {translate('notFound.back', { site: DEFAULT_SITE })}
          </Link>
        </div>
      </Main>
    </AppShell>
  )
}
