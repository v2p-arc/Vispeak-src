import Link from 'next/link'
import { ArrowUpRight, Heart } from 'lucide-react'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'

export function SupportFooterSection({
  dict,
  version,
  releaseUrl,
}: {
  dict: SiteDictionary
  version: string
  releaseUrl: string
}) {
  const { support, footer } = dict

  return (
    <>
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <Reveal>
            <SpotlightCard className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5">
                  <Heart className="h-5 w-5 text-accent" />
                  <h2 className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
                    {support.heading}
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary sm:text-base">
                  {support.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={support.boostyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-text shadow-[0_6px_20px_rgba(var(--accent-rgb),0.26)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                >
                  <span>{support.boostyLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={support.dalinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-window px-5 py-2.5 text-sm font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/60"
                >
                  <span>{support.dalinkLabel}</span>
                  <ArrowUpRight className="h-4 w-4 text-secondary" />
                </a>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-border py-10 text-xs text-secondary sm:text-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-primary">
              <img
                src="/vispeak-icon.png"
                alt="Vispeak"
                width={22}
                height={22}
                className="h-5 w-5 rounded"
              />
              <span className="font-semibold">Vispeak</span>
              <span className="font-mono text-xs text-secondary tabular-nums">
                {footer.versionLabel} v{version}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href={releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-primary"
              >
                {footer.releasesLabel}
              </a>
              <a
                href={footer.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-primary"
              >
                {footer.portfolioLabel}
              </a>
              <Link
                href={footer.langSwitchHref}
                className="font-medium text-primary transition-opacity hover:opacity-80"
              >
                {footer.langSwitchLabel}
              </Link>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-secondary">{footer.licenseNote}</p>
        </div>
      </footer>
    </>
  )
}
