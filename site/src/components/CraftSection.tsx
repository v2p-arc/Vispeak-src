import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'

const MINI_EQ_BARS = [
  { h: 'h-3', delay: '0ms' },
  { h: 'h-4', delay: '120ms' },
  { h: 'h-2.5', delay: '240ms' },
  { h: 'h-4', delay: '80ms' },
  { h: 'h-3.5', delay: '200ms' },
  { h: 'h-2.5', delay: '320ms' },
  { h: 'h-4', delay: '160ms' },
]

export function CraftSection({ dict }: { dict: SiteDictionary }) {
  const { heading, subtitle, items, insertionMethodsTitle, insertionMethods } = dict.craft
  const [overlaysItem, ramItem, historyItem, promptItem] = items
  const ramChips =
    dict.locale === 'ru'
      ? ['Выкл', '1 мин', '5 мин', '15 мин']
      : ['Never', '1 min', '5 min', '15 min']

  return (
    <section className="border-t border-border py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-[-0.03em] text-primary sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-secondary sm:text-lg">
              {subtitle}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left column (7 cols) */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            {overlaysItem && (
              <Reveal delayMs={60}>
                <SpotlightCard className="rounded-2xl border border-border bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-primary">
                      {overlaysItem.title}
                    </h3>
                    <span className="rounded-full border border-border bg-window px-2.5 py-0.5 font-mono text-xs text-secondary">
                      {overlaysItem.meta}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                    {overlaysItem.description}
                  </p>

                  {/* Animated miniature visual schematics of the 3 Vispeak overlay skins */}
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {/* Full */}
                    <div className="flex h-16 flex-col justify-between rounded-xl border border-accent/40 bg-window p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="h-1 w-6 rounded-full bg-secondary/40" />
                        <span className="h-1 w-3 rounded-full bg-secondary/30" />
                      </div>
                      <div className="flex h-6 items-center justify-center gap-1 rounded-md border border-border bg-overlay px-2">
                        {MINI_EQ_BARS.map((bar, idx) => (
                          <span
                            key={idx}
                            style={{ animationDelay: bar.delay }}
                            className={`w-[2px] origin-center rounded-full bg-accent animate-[eq-bar-dance_900ms_ease-in-out_infinite] ${bar.h}`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Compact */}
                    <div className="flex h-16 items-center justify-center rounded-xl border border-border bg-window p-2.5">
                      <div className="flex items-center gap-1.5 rounded-full border border-border bg-overlay px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                        <div className="flex items-center gap-0.5">
                          {MINI_EQ_BARS.slice(0, 5).map((bar, idx) => (
                            <span
                              key={idx}
                              style={{ animationDelay: bar.delay }}
                              className="h-2.5 w-[2px] origin-center rounded-full bg-accent/85 animate-[eq-bar-dance_850ms_ease-in-out_infinite]"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* At Caret */}
                    <div className="flex h-16 flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-window p-2.5">
                      <div className="flex h-4 w-11 items-center justify-center gap-0.5 rounded-full border border-border bg-overlay px-1.5">
                        {MINI_EQ_BARS.slice(0, 4).map((bar, idx) => (
                          <span
                            key={idx}
                            style={{ animationDelay: bar.delay }}
                            className="h-2 w-[2px] origin-center rounded-full bg-accent animate-[eq-bar-dance_800ms_ease-in-out_infinite]"
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="h-0.5 w-5 rounded-full bg-secondary/40" />
                        <span className="h-3 w-px bg-primary animate-pulse" />
                        <span className="h-0.5 w-3 rounded-full bg-secondary/30" />
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            )}

            {ramItem && (
              <Reveal delayMs={140}>
                <SpotlightCard className="rounded-2xl border border-border bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-primary">
                      {ramItem.title}
                    </h3>
                    <span className="rounded-full border border-border bg-window px-2.5 py-0.5 font-mono text-xs text-secondary tabular-nums">
                      {ramItem.meta}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                    {ramItem.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {ramChips.map((step, idx) => (
                        <span
                          key={step}
                          className={`rounded-full border px-3 py-1 font-mono text-xs tabular-nums ${
                            idx === 2
                              ? 'border-accent/50 bg-accent/10 font-semibold text-primary'
                              : 'border-border bg-window text-secondary'
                          }`}
                        >
                          {step}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-success tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-success" />
                      <span>828 MB → 0 MB</span>
                    </span>
                  </div>
                </SpotlightCard>
              </Reveal>
            )}
          </div>

          {/* Right column (5 cols) */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {historyItem && (
              <Reveal delayMs={100} className="flex-1">
                <SpotlightCard className="h-full rounded-2xl border border-border bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-primary">
                      {historyItem.title}
                    </h3>
                    <span className="rounded-full border border-border bg-window px-2.5 py-0.5 font-mono text-xs text-secondary">
                      {historyItem.meta}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                    {historyItem.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            )}

            {promptItem && (
              <Reveal delayMs={180} className="flex-1">
                <SpotlightCard className="h-full rounded-2xl border border-border bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-primary">
                      {promptItem.title}
                    </h3>
                    <span className="rounded-full border border-border bg-window px-2.5 py-0.5 font-mono text-xs text-secondary">
                      {promptItem.meta}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                    {promptItem.description}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-window px-3.5 py-2 font-mono text-xs text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>React, Tauri, Rust</span>
                  </div>
                </SpotlightCard>
              </Reveal>
            )}
          </div>
        </div>

        {/* Bottom 5 text insertion methods band */}
        <Reveal delayMs={200}>
          <SpotlightCard className="mt-5 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h3 className="text-sm font-semibold text-primary sm:text-base">
                {insertionMethodsTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {insertionMethods.map((method) => (
                  <span
                    key={method}
                    className="rounded-full border border-border bg-window px-3.5 py-1.5 font-mono text-xs text-secondary sm:text-sm"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  )
}
