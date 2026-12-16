import { ClipboardCheck, Cpu, Keyboard } from 'lucide-react'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'

const STEP_ICONS = [Keyboard, Cpu, ClipboardCheck] as const

export function HowItWorksSection({ dict }: { dict: SiteDictionary }) {
  const { heading, subtitle, steps } = dict.howItWorks

  return (
    <section className="py-20 sm:py-24">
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

        <div className="relative mt-10">
          {/* Desktop horizontal signal-rail connector with traveling accent pulse */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-[16%] left-[16%] hidden h-px overflow-hidden bg-border md:block"
          >
            <div className="h-full w-1/4 bg-accent animate-[signal-travel_3.4s_ease-in-out_infinite]" />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? Keyboard
              return (
                <Reveal key={step.number} delayMs={index * 110} className="h-full">
                  <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-window text-accent">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
                          {step.number}
                        </span>
                      </div>

                      <h3 className="mt-5 text-lg font-semibold tracking-tight text-primary">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                        {step.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-border/70 pt-4">
                      <span className="inline-flex rounded-full border border-border bg-window px-3 py-1 font-mono text-xs text-secondary">
                        {step.detail}
                      </span>
                    </div>
                  </SpotlightCard>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
