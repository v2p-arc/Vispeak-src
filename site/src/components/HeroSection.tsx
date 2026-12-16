'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Download } from 'lucide-react'
import { AcousticBackdrop } from './AcousticBackdrop'
import { DictationWorkbench, type ShowcasePhase } from './DictationWorkbench'
import type { SiteDictionary } from '@/lib/dictionary'
import { detectClientOs, type DetectedOs } from '@/lib/os-detect'
import type { ReleaseData } from '@/lib/releases'

export function HeroSection({
  dict,
  release,
  isEmbed = false,
}: {
  dict: SiteDictionary
  release: ReleaseData
  isEmbed?: boolean
}) {
  const [os, setOs] = useState<DetectedOs>('unknown')
  const [phase, setPhase] = useState<ShowcasePhase>('hotkey')

  useEffect(() => {
    setOs(detectClientOs())
  }, [])

  const primaryHref =
    os === 'windows'
      ? release.assets.windowsExe.url
      : os === 'ubuntu-debian'
        ? release.assets.ubuntuDeb.url
        : os === 'fedora'
          ? release.assets.fedoraRpm.url
          : '#download'

  const primaryLabel = dict.hero.primaryCtaByOs[os]
  const isExternalDownload = primaryHref.startsWith('https://')

  return (
    <section
      id="demo"
      className={`relative overflow-hidden ${
        isEmbed
          ? 'flex min-h-screen items-center py-8'
          : 'flex flex-1 items-center py-10 sm:py-12'
      }`}
    >
      <AcousticBackdrop phase={phase} />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Value proposition & OS-aware CTA */}
        <div className="lg:col-span-5">
          {isEmbed && (
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-3 py-1.5">
              <img
                src="/vispeak-icon.png"
                alt="Vispeak"
                width={20}
                height={20}
                className="h-5 w-5 rounded"
              />
              <span className="text-sm font-semibold text-primary">Vispeak</span>
              <span className="font-mono text-xs text-secondary tabular-nums">
                v{release.version}
              </span>
            </div>
          )}

          <h1 className="text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-primary text-balance sm:text-5xl lg:text-[3.25rem]">
            {dict.hero.headline}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            {dict.hero.subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={primaryHref}
              target={isExternalDownload ? '_blank' : undefined}
              rel={isExternalDownload ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-accent-text shadow-[0_8px_28px_rgba(var(--accent-rgb),0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 sm:text-base"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>{primaryLabel}</span>
              <span className="font-mono text-xs opacity-80 tabular-nums">
                v{release.version}
              </span>
            </a>

            {!isEmbed && (
              <a
                href={release.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-5 py-3.5 text-sm font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/60"
              >
                <span>{dict.hero.secondaryCta}</span>
                <ArrowUpRight className="h-4 w-4 text-secondary" />
              </a>
            )}
          </div>

          {os === 'macos' && !isEmbed && (
            <p className="mt-3 text-xs text-secondary">{dict.hero.macosNotice}</p>
          )}

          <ul className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-secondary sm:text-sm">
            {dict.hero.metaBadges.map((badge, idx) => (
              <li key={badge} className="inline-flex items-center gap-3">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                <span>{badge}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right column: Continuous Looping Product Cinema */}
        <div className="lg:col-span-7">
          <DictationWorkbench
            dict={dict}
            isEmbed={isEmbed}
            onPhaseChange={setPhase}
          />
        </div>
      </div>
    </section>
  )
}
