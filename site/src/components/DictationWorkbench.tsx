'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Pause, Play } from 'lucide-react'
import { EqualizerCanvas } from './EqualizerCanvas'
import type {
  EqualizerStyleId,
  OverlaySkinId,
  SiteDictionary,
  TargetAppId,
} from '@/lib/dictionary'

export type ShowcasePhase = 'hotkey' | 'recording' | 'processing' | 'pasted'
type OverlayAccentId = 'orange' | 'white' | 'black'

const OVERLAY_ACCENT_RGB: Record<OverlayAccentId, [number, number, number]> = {
  orange: [255, 85, 51],
  white: [245, 245, 247],
  black: [28, 28, 30],
}

const APP_IDS: TargetAppId[] = ['vscode', 'telegram', 'notes']
const SKIN_IDS: OverlaySkinId[] = ['full', 'compact', 'mini']
const EQ_IDS: EqualizerStyleId[] = ['spectrum', 'spectrum_wave', 'neon_threads', 'particles']
const ACCENT_IDS: OverlayAccentId[] = ['orange', 'white', 'black']

const PHASE_DURATION: Record<ShowcasePhase, number> = {
  hotkey: 750,
  recording: 2700,
  processing: 750,
  pasted: 2400,
}

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const mins = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0')
  const secs = (totalSec % 60).toString().padStart(2, '0')
  const tenths = Math.floor((ms % 1000) / 100).toString()
  return `${mins}:${secs}.${tenths}`
}

export function DictationWorkbench({
  dict,
  isEmbed = false,
  onPhaseChange,
}: {
  dict: SiteDictionary
  isEmbed?: boolean
  onPhaseChange?: (phase: ShowcasePhase) => void
}) {
  const wb = dict.hero.workbench
  const [activeApp, setActiveApp] = useState<TargetAppId>('vscode')
  const [phase, setPhase] = useState<ShowcasePhase>('hotkey')
  const [isPaused, setIsPaused] = useState(false)
  const [skin, setSkin] = useState<OverlaySkinId>('full')
  const [eqStyle, setEqStyle] = useState<EqualizerStyleId>('spectrum_wave')
  const [overlayAccent, setOverlayAccent] = useState<OverlayAccentId>('orange')
  const [elapsedMs, setElapsedMs] = useState(0)

  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('pasted')
      setIsPaused(true)
      return
    }
  }, [])

  useEffect(() => {
    if (phaseTimerRef.current) {
      clearTimeout(phaseTimerRef.current)
      phaseTimerRef.current = null
    }
    if (tickTimerRef.current) {
      clearInterval(tickTimerRef.current)
      tickTimerRef.current = null
    }

    if (isPaused) return

    if (phase === 'recording') {
      const startedAt = Date.now()
      setElapsedMs(0)
      tickTimerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startedAt)
      }, 100)
    } else if (phase === 'hotkey') {
      setElapsedMs(0)
    }

    phaseTimerRef.current = setTimeout(() => {
      if (phase === 'hotkey') {
        setPhase('recording')
      } else if (phase === 'recording') {
        setPhase('processing')
      } else if (phase === 'processing') {
        setPhase('pasted')
      } else {
        setActiveApp((prev) => {
          const idx = APP_IDS.indexOf(prev)
          return APP_IDS[(idx + 1) % APP_IDS.length]
        })
        setPhase('hotkey')
      }
    }, PHASE_DURATION[phase])

    return () => {
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current)
      if (tickTimerRef.current) clearInterval(tickTimerRef.current)
    }
  }, [phase, isPaused, activeApp])

  const handleSelectApp = (appId: TargetAppId) => {
    setActiveApp(appId)
    setElapsedMs(0)
    setPhase('hotkey')
  }

  const currentApp = wb.apps[activeApp]
  const accentRgb = OVERLAY_ACCENT_RGB[overlayAccent]

  const statusLabel =
    phase === 'hotkey'
      ? wb.hotkeyPressed
      : phase === 'recording'
        ? wb.statusRecording
        : phase === 'processing'
          ? wb.statusProcessing
          : wb.statusPasted

  const statusDotClass =
    phase === 'hotkey' || phase === 'recording'
      ? 'bg-accent'
      : phase === 'processing'
        ? 'bg-processing'
        : 'bg-success'

  const overlaySurfaceClass =
    overlayAccent === 'white'
      ? 'bg-[#141414] text-[#f5f5f7]'
      : overlayAccent === 'black'
        ? 'bg-[#ffffff] text-[#1c1c1e]'
        : 'bg-overlay text-primary'

  const overlayMutedClass =
    overlayAccent === 'white'
      ? 'text-[#8e8e93]'
      : overlayAccent === 'black'
        ? 'text-[#52525b]'
        : 'text-secondary'

  const overlayBorderClass =
    phase === 'recording'
      ? overlayAccent === 'black'
        ? 'border-[#1c1c1e]/45'
        : overlayAccent === 'white'
          ? 'border-[#f5f5f7]/45'
          : 'border-accent/60'
      : phase === 'processing'
        ? 'border-processing/60'
        : 'border-border'

  const eqMode =
    phase === 'recording'
      ? 'recording'
      : phase === 'processing'
        ? 'processing'
        : 'pasted'

  const showOverlay = phase === 'recording' || phase === 'processing'

  const renderCaretLine = () => {
    const pasted = phase === 'pasted'
    return (
      <div className="relative inline">
        {pasted && (
          <span className="rounded px-1 py-0.5 text-primary animate-[paste-flash_900ms_ease-out_forwards]">
            {currentApp.dictatedText}
          </span>
        )}
        {!pasted && !currentApp.existingText && (
          <span className="text-secondary/65">{currentApp.placeholder}</span>
        )}
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-4 w-[2px] translate-y-[2px] bg-accent animate-pulse"
        />
        {skin === 'mini' && showOverlay && (
          <div
            className={`absolute bottom-full left-0 mb-2 flex h-7 w-28 items-center gap-1.5 rounded-full border px-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] ${overlaySurfaceClass} ${overlayBorderClass}`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass}`} />
            <div className="h-4 flex-1">
              <EqualizerCanvas
                style={eqStyle}
                mode={eqMode}
                accentRgb={accentRgb}
                maxHeight={14}
                barCount={16}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* Studio desktop frame */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_64px_rgba(0,0,0,0.4)]">
        {/* Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 rounded-full bg-border" />
            </div>

            <div className="flex items-center gap-1" role="tablist" aria-label="Target application">
              {APP_IDS.map((appId) => {
                const active = activeApp === appId
                return (
                  <button
                    key={appId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectApp(appId)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border border-border bg-window text-primary'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {wb.apps[appId].name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              aria-live="polite"
              className="flex items-center gap-2 rounded-full border border-border bg-window px-2.5 py-1 text-[11px] font-medium text-secondary"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
              <span>{statusLabel}</span>
            </div>

            {!isEmbed && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? wb.resumeLoop : wb.pauseLoop}
                title={isPaused ? wb.resumeLoop : wb.pauseLoop}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-window text-secondary transition-colors hover:border-secondary/60 hover:text-primary"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* Target App Viewport with subtle studio framing */}
        <div
          className="relative flex min-h-[280px] sm:min-h-[308px] flex-col justify-between bg-window p-5 sm:p-6"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, rgba(var(--accent-rgb), 0.06), transparent 55%)',
          }}
        >
          <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-2.5 text-xs text-secondary">
            <span className="truncate font-mono">{currentApp.windowTitle}</span>
            <span className="font-mono text-[11px] opacity-70">x86_64</span>
          </div>

          {activeApp === 'vscode' && (
            <div className="flex-1 font-mono text-xs sm:text-sm leading-relaxed text-primary">
              <div className="flex gap-4">
                <div className="select-none text-right text-secondary/45 tabular-nums">
                  <div>1</div>
                  <div>2</div>
                  <div>3</div>
                  <div>4</div>
                </div>
                <div className="min-w-0 flex-1 whitespace-pre-wrap">
                  <span className="text-secondary">{currentApp.existingText}</span>
                  {renderCaretLine()}
                </div>
              </div>
            </div>
          )}

          {activeApp === 'telegram' && (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="max-w-[82%] self-start rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-2.5 text-xs sm:text-sm text-primary">
                {dict.locale === 'ru'
                  ? 'Когда будут готовы новые сборки под Windows и Fedora?'
                  : 'When are the new Windows and Fedora builds ready?'}
              </div>
              <div className="rounded-xl border border-border bg-surface px-4 py-3 text-xs sm:text-sm text-primary">
                {renderCaretLine()}
              </div>
            </div>
          )}

          {activeApp === 'notes' && (
            <div className="flex-1 text-sm leading-relaxed text-primary">
              <div className="whitespace-pre-wrap">
                <span className="text-secondary">{currentApp.existingText}</span>
                {renderCaretLine()}
              </div>
            </div>
          )}

          {/* Phase 1: Tactile Ctrl + Space keycap press */}
          {phase === 'hotkey' && (
            <div className="mx-auto mt-4 flex items-center justify-center">
              <div className="flex items-center gap-2 rounded-2xl border border-accent/40 bg-overlay px-4 py-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.5)] animate-[keycap-press_700ms_ease-out]">
                <kbd className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                  Ctrl
                </kbd>
                <span className="text-xs text-secondary">+</span>
                <kbd className="rounded-lg border border-accent/50 bg-accent/15 px-4 py-1 font-mono text-xs font-semibold text-primary">
                  Space
                </kbd>
              </div>
            </div>
          )}

          {/* Phase 2 & 3: Floating Vispeak Overlay (Full & Compact) */}
          {showOverlay && skin === 'full' && (
            <div
              className={`mx-auto mt-4 w-full max-w-[360px] rounded-2xl border px-4 py-3 shadow-[0_14px_36px_rgba(0,0,0,0.5)] transition-colors ${overlaySurfaceClass} ${overlayBorderClass}`}
            >
              <div className={`flex items-center justify-between gap-2 text-[11px] ${overlayMutedClass}`}>
                <span className="truncate font-medium opacity-95">{currentApp.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums">{formatElapsed(elapsedMs)}</span>
                  <span className="font-medium">Vispeak</span>
                </div>
              </div>

              <div className="my-2 h-9 w-full">
                <EqualizerCanvas
                  style={eqStyle}
                  mode={eqMode}
                  accentRgb={accentRgb}
                  maxHeight={28}
                  barCount={36}
                />
              </div>

              {phase === 'processing' && (
                <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-border">
                  <div className="h-full w-2/5 rounded-full bg-processing animate-[processing-sweep_700ms_ease-in-out_infinite]" />
                </div>
              )}

              <div className={`flex items-center justify-between text-[11px] ${overlayMutedClass}`}>
                <span>
                  {phase === 'processing' ? wb.statusProcessing : wb.statusRecording}
                </span>
                <span>{wb.cancelLabel}</span>
              </div>
            </div>
          )}

          {showOverlay && skin === 'compact' && (
            <div
              className={`mx-auto mt-4 flex h-10 w-52 items-center gap-2.5 rounded-full border px-3.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)] ${overlaySurfaceClass} ${overlayBorderClass}`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`} />
              <div className="h-5 flex-1">
                <EqualizerCanvas
                  style={eqStyle}
                  mode={eqMode}
                  accentRgb={accentRgb}
                  maxHeight={18}
                  barCount={22}
                />
              </div>
              <span className={`font-mono text-[11px] tabular-nums ${overlayMutedClass}`}>
                {formatElapsed(elapsedMs)}
              </span>
            </div>
          )}

          {/* Phase 4: Pasted & clipboard restored floating confirmation */}
          {phase === 'pasted' && (
            <div className="mx-auto mt-4 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-success/45 bg-overlay px-3.5 py-1.5 text-xs font-medium text-primary shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
                <Check className="h-3.5 w-3.5 text-success" />
                <span>{wb.clipboardRestored}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Overlay Customization Strip (hidden in embed=1) */}
      {!isEmbed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-xs">
          {/* Overlay Skin */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-secondary">{wb.skinLabel}:</span>
            {SKIN_IDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSkin(s)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 font-medium transition-colors ${
                  skin === s
                    ? 'border border-border bg-window text-primary'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {wb.skins[s]}
              </button>
            ))}
          </div>

          {/* Equalizer Style */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-secondary">{wb.equalizerLabel}:</span>
            {EQ_IDS.map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => setEqStyle(eq)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 font-medium transition-colors ${
                  eqStyle === eq
                    ? 'border border-border bg-window text-primary'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {wb.equalizers[eq]}
              </button>
            ))}
          </div>

          {/* Overlay Accent */}
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-secondary">{wb.accentLabel}:</span>
            {ACCENT_IDS.map((acc) => {
              const bg =
                acc === 'orange'
                  ? 'bg-[#ff5533]'
                  : acc === 'white'
                    ? 'bg-[#f5f5f7]'
                    : 'bg-[#1c1c1e]'
              return (
                <button
                  key={acc}
                  type="button"
                  aria-label={wb.accents[acc]}
                  title={wb.accents[acc]}
                  onClick={() => setOverlayAccent(acc)}
                  className={`h-5 w-5 cursor-pointer rounded-full border transition-transform ${bg} ${
                    overlayAccent === acc
                      ? 'scale-110 border-accent ring-2 ring-accent/40'
                      : 'border-border'
                  }`}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
