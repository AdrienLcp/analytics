import { WaitingStatus } from '@adrienlcp/react'
import type React from 'react'

import { useTranslate } from '@/presentation/i18n/i18n-provider'

import './legal-page.sass'
import './legal-page-skeleton.sass'

/**
 * Each section of the page, in its order, and the lines each block of its
 * body sets: on a wide screen, then on a phone.
 */
const SECTIONS = [
  {
    blocks: [
      [2, 3],
      [2, 3]
    ],
    name: 'publisher'
  },
  {
    blocks: [
      [1, 2],
      [4, 4]
    ],
    name: 'host'
  },
  {
    blocks: [
      [2, 3],
      [11, 16]
    ],
    name: 'device'
  },
  {
    blocks: [
      [3, 6],
      [3, 6],
      [2, 3],
      [4, 6]
    ],
    name: 'server'
  },
  {
    blocks: [
      [2, 3],
      [2, 4]
    ],
    name: 'measurement'
  },
  { blocks: [[3, 5]], name: 'thirdParties' },
  {
    blocks: [
      [4, 7],
      [2, 3]
    ],
    name: 'rights'
  }
] as const

const LINE_KEYS = Array.from({ length: 16 }, (_, line) => `line-${line}`)

const BLOCK_KEYS = ['first', 'second', 'third', 'fourth'] as const

const lineClass = ({
  index,
  wide,
  narrow
}: {
  index: number
  narrow: number
  wide: number
}): string => {
  if (index === narrow - 1)
    return index < wide ? 'bone short' : 'bone short narrow-only'

  return index < wide ? 'bone' : 'bone narrow-only'
}

/**
 * The legal page before its chunk lands: its title, which the page always
 * prints, then each section's heading and body as blocks at their places.
 */
export const LegalPageSkeleton: React.FC = () => {
  const translate = useTranslate()

  return (
    <>
      <div aria-hidden='true' className='legal-page legal-page-skeleton'>
        <div className='legal-head'>
          <h1>{translate('legal.title')}</h1>
          <p>
            <span className='bone' />
            <span className='bone' />
            <span className='bone short' />
          </p>
        </div>
        <div className='legal-sections'>
          {SECTIONS.map(({ blocks, name }) => (
            <div className='legal-section' key={name}>
              <h2>
                <span className='bone' />
              </h2>
              <div className='legal-body'>
                {blocks.map(([wide, narrow], block) => (
                  <p key={BLOCK_KEYS[block]}>
                    {LINE_KEYS.slice(0, narrow).map((line, index) => (
                      <span
                        className={lineClass({ index, narrow, wide })}
                        key={line}
                      />
                    ))}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <WaitingStatus
        label={translate('loading.page', { title: translate('legal.title') })}
      />
    </>
  )
}
