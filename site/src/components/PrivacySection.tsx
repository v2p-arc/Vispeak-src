import { Check, Cloud, Cpu, FolderLock, Mic, ShieldCheck, X } from 'lucide-react'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'

export function PrivacySection({ dict }: { dict: SiteDictionary }) {
  const {
    heading,
    subtitle,
    cloudHeader,
    vispeakHeader,
    diagram,
    rows,
    pathsTitle,
    windowsPathLabel,
    linuxPathLabel,
    networkNote,
  } = dict.privacy

  return (
    <section id="privacy" className="border-t border-border py-20 sm:py-24">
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

        {/* Animated 2-column Data-Flow Diagram */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Cloud pipeline (leaking dashed stream) */}
          <Reveal delayMs={60}>
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-secondary">
                  {diagram.cloudFlowTitle}
                </span>
                <span className="rounded-full border border-border bg-window px-2.5 py-0.5 font-mono text-[11px] text-secondary">
                  {diagram.cloudFlowBadge}
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 px-2">
                <div className="flex flex-col items-center gap-1.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-window text-secondary">
                    <Mic className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] text-secondary">{diagram.micLabel}</span>
                </div>

                <div className="relative h-6 flex-1 overflow-hidden">
                  <div className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 border-t border-dashed border-secondary/45" />
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-0 h-2 w-2 -translate-y-1/2 rounded-full bg-secondary/75 animate-[packet-leak_2.2s_linear_infinite]"
                  />
                  <span
                    aria-hidden="true"
                    style={{ animationDelay: '750ms' }}
                    className="absolute top-1/2 left-0 h-2 w-2 -translate-y-1/2 rounded-full bg-secondary/55 animate-[packet-leak_2.2s_linear_infinite]"
                  />
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-window text-secondary">
                    <Cloud className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] text-secondary">{diagram.serverLabel}</span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Vispeak sealed local CPU boundary */}
          <Reveal delayMs={140}>
            <SpotlightCard className="rounded-2xl border border-success/40 bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-primary">
                  {diagram.localFlowTitle}
                </span>
                <span className="rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-success">
                  {diagram.localFlowBadge}
                </span>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 px-2">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-window text-accent">
                      <Mic className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] text-secondary">{diagram.micLabel}</span>
                  </div>

                  <div className="h-px w-8 bg-success/55 sm:w-12" />

                  <div className="relative flex flex-col items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-2xl border border-success/35 animate-[local-ring_2.8s_ease-in-out_infinite]"
                    />
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-success/50 bg-window text-success">
                      <Cpu className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] text-primary">
                      {diagram.localEngineLabel}
                    </span>
                  </div>
                </div>

                {/* Solid shield barrier separating local compute from network */}
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-px bg-success/45" />
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-success/35 bg-success/10 text-success">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>

        {/* Comparison table */}
        <Reveal delayMs={180}>
          <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="hidden border-b border-border bg-window/60 px-6 py-3.5 text-xs font-semibold text-secondary sm:grid sm:grid-cols-12 sm:gap-4">
              <div className="sm:col-span-3" />
              <div className="sm:col-span-4">{cloudHeader}</div>
              <div className="text-primary sm:col-span-5">{vispeakHeader}</div>
            </div>

            <div className="divide-y divide-border">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-6 sm:py-4"
                >
                  <div className="text-sm font-semibold text-primary sm:col-span-3">
                    {row.label}
                  </div>

                  <div className="flex items-start gap-2 text-sm text-secondary sm:col-span-4">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-secondary/60" />
                    <div>
                      <span className="mr-1.5 text-xs font-medium text-secondary/75 sm:hidden">
                        {cloudHeader}:
                      </span>
                      <span>{row.cloud}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm font-medium text-primary sm:col-span-5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <div>
                      <span className="mr-1.5 text-xs font-medium text-secondary sm:hidden">
                        {vispeakHeader}:
                      </span>
                      <span>{row.vispeak}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Local storage transparency strip */}
        <Reveal delayMs={220}>
          <SpotlightCard className="mt-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-window text-accent">
                  <FolderLock className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-primary">{pathsTitle}</h3>
                  <p className="mt-1 text-xs text-secondary sm:text-sm">{networkNote}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-window px-3.5 py-2 text-xs">
                  <span className="font-medium text-secondary">{windowsPathLabel}:</span>
                  <code className="font-mono text-primary">%LOCALAPPDATA%/app.vispeak</code>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-window px-3.5 py-2 text-xs">
                  <span className="font-medium text-secondary">{linuxPathLabel}:</span>
                  <code className="font-mono text-primary">~/.local/share/app.vispeak</code>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  )
}
