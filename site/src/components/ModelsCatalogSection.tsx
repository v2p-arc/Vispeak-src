'use client'

import { useState } from 'react'
import { Globe } from 'lucide-react'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'
import {
  filterModels,
  getModelFilterCounts,
  type ModelFilterId,
} from '@/lib/models-data'

const FILTER_ORDER: ModelFilterId[] = ['recommended', 'ru-en', 'multilingual', 'low-end', 'all']

const WAVEFORM_BARS = Array.from({ length: 44 }, (_, i) => {
  const height = Math.abs(Math.sin(i * 0.28)) * Math.abs(Math.sin(i * 0.08)) * 100
  if (height > 68) return 12
  if (height > 40) return 8
  if (height > 16) return 4
  return 2
})

function RatingDots({ rating, label }: { rating: number; label: string }) {
  return (
    <div
      className="mt-1.5 flex gap-1.5"
      role="img"
      aria-label={`${label}: ${rating} / 5`}
    >
      {[1, 2, 3, 4, 5].map((val) => (
        <span
          key={val}
          className={`h-2 w-2 rounded-full ${val <= rating ? 'bg-accent' : 'bg-border'}`}
        />
      ))}
    </div>
  )
}

export function ModelsCatalogSection({ dict }: { dict: SiteDictionary }) {
  const [activeFilter, setActiveFilter] = useState<ModelFilterId>('recommended')
  const counts = getModelFilterCounts()
  const models = filterModels(activeFilter)

  return (
    <section id="models" className="border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-[-0.03em] text-primary sm:text-4xl">
              {dict.models.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-secondary sm:text-lg">
              {dict.models.subtitle}
            </p>
          </div>
        </Reveal>

        {/* Filter bar */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label={dict.models.heading}
        >
          {FILTER_ORDER.map((filterId) => {
            const active = activeFilter === filterId
            return (
              <button
                key={filterId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(filterId)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                  active
                    ? 'border-accent bg-accent font-semibold text-accent-text shadow-[0_4px_16px_rgba(var(--accent-rgb),0.25)]'
                    : 'border-border bg-surface text-secondary hover:border-secondary/60 hover:text-primary'
                }`}
              >
                <span>{dict.models.filters[filterId]}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'opacity-85' : 'text-secondary/80'
                  }`}
                >
                  {counts[filterId]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Models grid */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {models.map((m) => (
            <SpotlightCard
              key={m.id}
              className={`group flex flex-col justify-between rounded-[20px] border bg-surface p-5 sm:p-6 ${
                m.recommended
                  ? 'border-accent/45 shadow-[0_8px_32px_rgba(var(--accent-rgb),0.08)]'
                  : 'border-border'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-bold tracking-tight text-primary sm:text-xl">
                    {m.name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {m.supportsStreaming && (
                      <span className="rounded-full border border-processing/35 bg-processing/10 px-2.5 py-0.5 text-[11px] font-medium text-processing">
                        {dict.models.streamingBadge}
                      </span>
                    )}
                    {m.translation === 'to-en' && (
                      <span className="rounded-full border border-border bg-window px-2.5 py-0.5 text-[11px] font-medium text-secondary">
                        {dict.models.translationEnBadge}
                      </span>
                    )}
                    {m.translation === 'pairs' && (
                      <span className="rounded-full border border-border bg-window px-2.5 py-0.5 text-[11px] font-medium text-secondary">
                        {dict.models.translationPairsBadge}
                      </span>
                    )}
                    {m.tags.map((tag) => {
                      const isRec = tag === 'Recommended'
                      return (
                        <span
                          key={tag}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                            isRec
                              ? 'border-accent/35 bg-accent/10 font-semibold text-primary'
                              : 'border-border bg-window font-medium text-secondary'
                          }`}
                        >
                          {dict.models.tags[tag]}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                  {m.description[dict.locale]}
                </p>
              </div>

              <div>
                {/* Waveform divider */}
                <div
                  aria-hidden="true"
                  className="my-4 flex h-4 w-full items-center justify-between px-1 opacity-35 transition-opacity duration-300 group-hover:opacity-75"
                >
                  {WAVEFORM_BARS.map((hPx, idx) => (
                    <span
                      key={idx}
                      className="w-[2px] rounded-full bg-accent"
                      style={{ height: `${hPx}px` }}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-[11px] text-secondary">
                        {dict.models.speedLabel}
                      </span>
                      <RatingDots rating={m.speedRating} label={dict.models.speedLabel} />
                    </div>
                    <div>
                      <span className="block text-[11px] text-secondary">
                        {dict.models.accuracyLabel}
                      </span>
                      <RatingDots rating={m.accuracyRating} label={dict.models.accuracyLabel} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-secondary tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 opacity-75" />
                      {m.languages} {dict.models.languagesUnit}
                    </span>
                    <span aria-hidden="true" className="text-border">
                      ·
                    </span>
                    <span>
                      {m.sizeMb} {dict.models.sizeUnit}
                    </span>
                    <span aria-hidden="true" className="text-border">
                      ·
                    </span>
                    <span>
                      {m.engineLabel} · {m.quantization}
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>

        <p className="mt-6 text-xs text-secondary sm:text-sm">{dict.models.downloadNote}</p>
      </div>
    </section>
  )
}
