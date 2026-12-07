import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import type { SiteId } from '@analytics/protocol/site-ids'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './presentation/plate-head.sass'
import './site-stats-page.sass'
import './site-stats-page-skeleton.sass'

type SiteStatsPageSkeletonProps = {
  site: SiteId
}

/**
 * The plate before its figures: only the site's name, at its place, and the
 * wait said where the lede will stand. What follows depends on the figures —
 * a full plate, an empty one or an error, lists of any length — so no block
 * stands for it.
 */
export const SiteStatsPageSkeleton: React.FC<SiteStatsPageSkeletonProps> = ({
  site
}) => {
  const translate = useTranslate()
  const label = translate('loading.figures', { site })

  return (
    <>
      <div
        aria-hidden='true'
        className='site-stats-page site-stats-page-skeleton'
      >
        <div className='plate-head'>
          <h1>{site}</h1>
          <p className='lede'>{label}</p>
        </div>
      </div>
      <WaitingStatus label={label} />
    </>
  )
}
