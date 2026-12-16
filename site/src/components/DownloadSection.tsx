'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Info, ShieldCheck, Terminal } from 'lucide-react'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import type { SiteDictionary } from '@/lib/dictionary'
import {
  detectClientOs,
  getDefaultDownloadTab,
  type DetectedOs,
  type DownloadTabId,
} from '@/lib/os-detect'
import type { ReleaseAsset, ReleaseData } from '@/lib/releases'

const TAB_ORDER: DownloadTabId[] = ['windows', 'ubuntu-debian', 'fedora']

function formatAssetMeta(asset: ReleaseAsset, sizeUnit: string): string {
  if (asset.sizeMb !== null) {
    return `${asset.filename} · ${asset.sizeMb} ${sizeUnit}`
  }
  return asset.filename
}

export function DownloadSection({
  dict,
  release,
}: {
  dict: SiteDictionary
  release: ReleaseData
}) {
  const [detectedOs, setDetectedOs] = useState<DetectedOs>('unknown')
  const [activeTab, setActiveTab] = useState<DownloadTabId>('windows')
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const os = detectClientOs()
    setDetectedOs(os)
    setActiveTab(getDefaultDownloadTab(os))
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopy = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command)
      setCopiedCmd(command)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedCmd(null)
      }, 2000)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  const sizeUnit = dict.models.sizeUnit

  const renderCommandBox = (command: string) => {
    const isCopied = copiedCmd === command
    return (
      <div className="mt-4 rounded-xl border border-border bg-window p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5" />
            <span>{dict.download.linux.commandHint}</span>
          </span>
          <button
            type="button"
            onClick={() => handleCopy(command)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-primary transition-colors hover:border-secondary/60"
          >
            {isCopied ? (
              <>
                <Check className="h-3 w-3 text-success" />
                <span>{dict.download.linux.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>{dict.download.linux.copyBtn}</span>
              </>
            )}
          </button>
        </div>
        <code className="block overflow-x-auto font-mono text-xs text-primary">
          {command}
        </code>
      </div>
    )
  }

  return (
    <section id="download" className="relative overflow-hidden border-t border-border py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(ellipse, rgba(255, 85, 51, 0.14) 0%, rgba(255, 85, 51, 0.03) 48%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-[-0.03em] text-primary sm:text-4xl">
                {dict.download.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-secondary sm:text-lg">
                {dict.download.subtitle}
              </p>
            </div>

            <div className="flex flex-col items-start gap-1 md:items-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs text-primary tabular-nums">
                <span className="text-secondary">{dict.download.versionPrefix}</span>
                <span className="font-semibold">v{release.version}</span>
              </span>
              {release.source === 'fallback' && (
                <span className="text-xs text-secondary">{dict.download.fallbackNotice}</span>
              )}
            </div>
          </div>
        </Reveal>

        {detectedOs === 'macos' && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-secondary sm:text-sm">
            <Info className="h-4 w-4 shrink-0 text-accent" />
            <span>{dict.hero.macosNotice}</span>
          </div>
        )}

        {/* OS Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label={dict.download.heading}
        >
          {TAB_ORDER.map((tabId) => {
            const active = activeTab === tabId
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tabId)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                  active
                    ? 'border-accent bg-accent font-semibold text-accent-text shadow-[0_4px_16px_rgba(var(--accent-rgb),0.25)]'
                    : 'border-border bg-surface text-secondary hover:border-secondary/60 hover:text-primary'
                }`}
              >
                {dict.download.tabs[tabId]}
              </button>
            )
          })}
        </div>

        {/* Active Tab Panel */}
        <Reveal delayMs={80}>
          <div className="mt-5 rounded-2xl border border-border bg-surface p-6 sm:p-7">
            {activeTab === 'windows' && (
              <div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <SpotlightCard className="flex flex-col justify-between rounded-xl border border-accent/40 bg-window p-5">
                    <div>
                      <h3 className="text-lg font-semibold text-primary">
                        {dict.download.windows.primaryTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-secondary">
                        {dict.download.windows.primaryDesc}
                      </p>
                    </div>
                    <div className="mt-5">
                      <a
                        href={release.assets.windowsExe.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-text shadow-[0_6px_20px_rgba(var(--accent-rgb),0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                      >
                        <Download className="h-4 w-4" />
                        <span>{dict.download.windows.primaryBtn}</span>
                      </a>
                      <p className="mt-2.5 font-mono text-xs text-secondary tabular-nums">
                        {formatAssetMeta(release.assets.windowsExe, sizeUnit)}
                      </p>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard className="flex flex-col justify-between rounded-xl border border-border bg-window p-5">
                    <div>
                      <h3 className="text-lg font-semibold text-primary">
                        {dict.download.windows.secondaryTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-secondary">
                        {dict.download.windows.secondaryDesc}
                      </p>
                    </div>
                    <div className="mt-5">
                      <a
                        href={release.assets.windowsMsi.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/60"
                      >
                        <Download className="h-4 w-4 text-accent" />
                        <span>{dict.download.windows.secondaryBtn}</span>
                      </a>
                      <p className="mt-2.5 font-mono text-xs text-secondary tabular-nums">
                        {formatAssetMeta(release.assets.windowsMsi, sizeUnit)}
                      </p>
                    </div>
                  </SpotlightCard>
                </div>

                <p className="mt-5 text-xs leading-relaxed text-secondary sm:text-sm">
                  {dict.download.windows.uacNote}
                </p>
              </div>
            )}

            {activeTab === 'ubuntu-debian' && (
              <div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <SpotlightCard className="rounded-xl border border-border bg-window p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-primary">
                        {dict.download.linux.ubuntuLabel}
                      </h3>
                      <a
                        href={release.assets.ubuntuDeb.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-text transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 sm:text-sm"
                      >
                        <Download className="h-4 w-4" />
                        <span>{dict.download.linux.downloadBtn}</span>
                      </a>
                    </div>
                    <p className="mt-2 font-mono text-xs text-secondary tabular-nums">
                      {formatAssetMeta(release.assets.ubuntuDeb, sizeUnit)}
                    </p>
                    {renderCommandBox('sudo apt install ./*ubuntu*.deb')}
                  </SpotlightCard>

                  <SpotlightCard className="rounded-xl border border-border bg-window p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-primary">
                        {dict.download.linux.debianLabel}
                      </h3>
                      <a
                        href={release.assets.debianDeb.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/60 sm:text-sm"
                      >
                        <Download className="h-4 w-4 text-accent" />
                        <span>{dict.download.linux.downloadBtn}</span>
                      </a>
                    </div>
                    <p className="mt-2 font-mono text-xs text-secondary tabular-nums">
                      {formatAssetMeta(release.assets.debianDeb, sizeUnit)}
                    </p>
                    {renderCommandBox('sudo apt install ./*debian*.deb')}
                  </SpotlightCard>
                </div>

                <p className="mt-5 text-xs leading-relaxed text-secondary sm:text-sm">
                  {dict.download.linux.waylandNote}
                </p>
              </div>
            )}

            {activeTab === 'fedora' && (
              <div>
                <SpotlightCard className="rounded-xl border border-border bg-window p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-primary">
                        {dict.download.linux.fedoraLabel}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-secondary tabular-nums">
                        {formatAssetMeta(release.assets.fedoraRpm, sizeUnit)}
                      </p>
                    </div>
                    <a
                      href={release.assets.fedoraRpm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-text transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                    >
                      <Download className="h-4 w-4" />
                      <span>{dict.download.linux.downloadBtn}</span>
                    </a>
                  </div>
                  {renderCommandBox('sudo dnf install ./*fedora*.rpm')}
                </SpotlightCard>

                <p className="mt-5 text-xs leading-relaxed text-secondary sm:text-sm">
                  {dict.download.linux.waylandNote}
                </p>
              </div>
            )}
          </div>
        </Reveal>

        {/* Signed auto-updates + Honest limitations */}
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          <Reveal delayMs={120}>
            <SpotlightCard className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6">
              <div>
                <div className="flex items-center gap-2.5 text-primary">
                  <ShieldCheck className="h-5 w-5 text-success" />
                  <h3 className="text-base font-semibold">{dict.download.updatesTitle}</h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                  {dict.download.updatesDesc}
                </p>
              </div>

              <div className="mt-5 pt-2">
                <a
                  href={release.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-accent"
                >
                  <span>{dict.download.allReleasesLink}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal delayMs={180}>
            <SpotlightCard className="h-full rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-2.5 text-primary">
                <Info className="h-5 w-5 text-secondary" />
                <h3 className="text-base font-semibold">{dict.download.limitationsTitle}</h3>
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-secondary">
                {dict.download.limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-secondary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
