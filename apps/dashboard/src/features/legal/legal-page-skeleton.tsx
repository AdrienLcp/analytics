import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './legal-page.sass'
import './legal-page-skeleton.sass'

/**
 * The legal page before its chunk lands: its title, which the page always
 * prints, and the wait said where the introduction will stand. The sections'
 * heights follow the locale and the width, so no block stands for them.
 */
export const LegalPageSkeleton: React.FC = () => {
  const translate = useTranslate()
  const title = translate('legal.title')
  const label = translate('loading.page', { title })

  return (
    <>
      <div aria-hidden='true' className='legal-page legal-page-skeleton'>
        <div className='legal-head'>
          <h1>{title}</h1>
          <p>{label}</p>
        </div>
      </div>
      <WaitingStatus label={label} />
    </>
  )
}
