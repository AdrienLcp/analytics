import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import type { SiteId } from '@analytics/protocol/site-ids'
import type { StatsPeriod } from '@analytics/protocol/site-stats'
import { WEB_VITAL_METRICS } from '@analytics/protocol/web-vitals'

import { useTranslate } from '@/presentation/i18n/i18n-provider'
import type { PlainTranslationKey } from '@/presentation/i18n/translation'

import { PERIOD_UNIT } from './domain/bucket'
import { PlateFrame } from './presentation/plate-frame'

import './presentation/breakdown-list.sass'
import './presentation/breakdowns.sass'
import './presentation/credits.sass'
import './presentation/plate-head.sass'
import './presentation/section-head.sass'
import './presentation/speed-credits.sass'
import './presentation/threshold-scale.sass'
import './presentation/traffic-table.sass'
import './site-stats-page.sass'
import './site-stats-page-skeleton.sass'

const ROWS = [1, 2, 3] as const
const CREDITS = [1, 2, 3, 4] as const

const Bone: React.FC<{ className?: string }> = ({ className }) => (
  <span className={className === undefined ? 'bone' : `bone ${className}`} />
)

type ListSkeletonProps = {
  span?: 'half' | 'third'
  title: PlainTranslationKey
}

const ListSkeleton: React.FC<ListSkeletonProps> = ({ span, title }) => {
  const translate = useTranslate()

  return (
    <div
      className={
        span === undefined ? 'breakdown-list' : `breakdown-list ${span}`
      }
    >
      <div className='list-head'>
        <h3>{translate(title)}</h3>
        <Bone className='total' />
      </div>
      <ol className='rows'>
        {ROWS.map((row) => (
          <li className='row' key={row}>
            <Bone className='key' />
            <Bone className='track' />
          </li>
        ))}
      </ol>
    </div>
  )
}

type SectionHeadSkeletonProps = {
  /** Set when the page always prints the same lede, drawn as blocks otherwise. */
  lede?: string
  /** Set when the page always prints the same title, drawn as blocks otherwise. */
  title?: string
}

const SectionHeadSkeleton: React.FC<SectionHeadSkeletonProps> = ({
  lede,
  title
}) => (
  <div className='section-head'>
    <h2>
      {title ?? (
        <>
          <Bone className='title' />
          <Bone className='title second' />
        </>
      )}
    </h2>
    <p>
      {lede ?? (
        <>
          <Bone />
          <Bone />
          <Bone className='short' />
        </>
      )}
    </p>
  </div>
)

type SiteStatsPageSkeletonProps = {
  period: StatsPeriod
  site: SiteId
}

/**
 * The plate before its figures: the page's own head, credits, frame and lists
 * at their real places, each figure a block. Only the site's name and the
 * labels the page always prints stand in it.
 */
export const SiteStatsPageSkeleton: React.FC<SiteStatsPageSkeletonProps> = ({
  period,
  site
}) => {
  const translate = useTranslate()

  return (
    <>
      <div
        aria-hidden='true'
        className='site-stats-page site-stats-page-skeleton'
      >
        <div className='plate-head'>
          <h1>{site}</h1>
          <p className='lede'>
            <Bone />
            <Bone />
            <Bone />
            <Bone className='short' />
          </p>
          <div className='meta'>
            <Bone className='meta-line' />
            <Bone className='meta-line' />
          </div>
        </div>
        <dl className='credits'>
          {CREDITS.map((credit) => (
            <div className='credit' key={credit}>
              <dt>
                <Bone className='label' />
              </dt>
              <dd>
                <Bone className='figure' />
                <small>
                  <Bone />
                  <Bone className='second' />
                </small>
              </dd>
            </div>
          ))}
        </dl>
        <PlateFrame
          title={translate('plate.title', { unit: PERIOD_UNIT[period] })}
        >
          <div className='chart-slot'>
            <Bone className='chart' />
          </div>
          <div className='traffic-table'>
            <span className='bone toggle' />
          </div>
        </PlateFrame>
        <SectionHeadSkeleton lede={translate('breakdowns.lede')} />
        <div className='breakdowns'>
          <ListSkeleton span='half' title='breakdowns.pages' />
          <ListSkeleton span='half' title='breakdowns.referrers' />
          <ListSkeleton span='third' title='breakdowns.countries' />
          <ListSkeleton span='third' title='breakdowns.locales' />
          <div className='column'>
            <ListSkeleton title='breakdowns.themes' />
            <ListSkeleton title='breakdowns.devices' />
          </div>
        </div>
        <SectionHeadSkeleton title={translate('speed.title')} />
        <dl className='speed-credits'>
          {WEB_VITAL_METRICS.map((metric) => (
            <div className='credit' key={metric}>
              <dt>
                {translate('speed.name', { metric })}
                <abbr>{translate('speed.abbr', { metric })}</abbr>
              </dt>
              <dd className='value'>
                <Bone className='figure' />
              </dd>
              <dd className='verdict'>
                <Bone className='short' />
              </dd>
              <dd>
                <div className='threshold-scale'>
                  <div className='bands'>
                    <Bone className='band' />
                  </div>
                  <div className='ticks' />
                </div>
                <small>
                  <Bone />
                  <Bone />
                  <Bone className='short' />
                </small>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <WaitingStatus label={translate('loading.figures', { site })} />
    </>
  )
}
