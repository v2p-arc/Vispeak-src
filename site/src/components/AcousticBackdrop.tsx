'use client'

import { useEffect, useRef } from 'react'
import type { ShowcasePhase } from './DictationWorkbench'

function getWaveColor(phase: ShowcasePhase): [number, number, number] {
  if (phase === 'processing') return [77, 216, 230]
  if (phase === 'pasted') return [126, 212, 145]
  return [255, 85, 51]
}

export function AcousticBackdrop({ phase }: { phase: ShowcasePhase }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef<ShowcasePhase>(phase)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const w = Math.max(100, Math.floor(rect.width))
      const h = Math.max(100, Math.floor(rect.height))

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const t = reducedMotion ? 1.8 : now / 1000
      const currentPhase = phaseRef.current
      const [r, g, b] = getWaveColor(currentPhase)
      const energy =
        currentPhase === 'recording'
          ? 1.0
          : currentPhase === 'processing'
            ? 0.85
            : currentPhase === 'pasted'
              ? 0.65
              : 0.55

      const waves = [
        { amp: 24 * energy, freq: 0.0042, speed: 0.65, yRatio: 0.44, alpha: 0.16, width: 1.5 },
        { amp: 34 * energy, freq: 0.0031, speed: -0.48, yRatio: 0.52, alpha: 0.24, width: 1.75 },
        { amp: 18 * energy, freq: 0.0056, speed: 0.92, yRatio: 0.6, alpha: 0.14, width: 1.25 },
      ]

      for (const wave of waves) {
        ctx.beginPath()
        const step = 12
        for (let x = 0; x <= w; x += step) {
          const norm = x / w
          const envelope = Math.sin(norm * Math.PI)
          const y =
            h * wave.yRatio +
            Math.sin(x * wave.freq + t * wave.speed) * wave.amp * envelope +
            Math.cos(x * wave.freq * 1.9 - t * wave.speed * 0.7) * (wave.amp * 0.35) * envelope
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${wave.alpha})`
        ctx.lineWidth = wave.width
        ctx.stroke()
      }
    }

    if (reducedMotion) {
      draw(performance.now())
      return
    }

    const loop = (now: number) => {
      draw(now)
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const isActive = phase === 'recording' || phase === 'processing'

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Technical studio dot grid */}
      <div className="bg-studio-grid absolute inset-0" />

      {/* Fine surface grain */}
      <div className="noise-layer absolute inset-0" />

      {/* Top-right ambient vermilion glow */}
      <div
        className={`absolute -top-28 right-[-8%] h-[520px] w-[520px] rounded-full transition-opacity duration-700 animate-[ambient-drift-a_20s_ease-in-out_infinite] ${
          isActive ? 'opacity-90' : 'opacity-65'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(255, 85, 51, 0.17) 0%, rgba(255, 85, 51, 0.05) 45%, transparent 72%)',
        }}
      />

      {/* Bottom-left subtle cyan inference glow */}
      <div
        className={`absolute -bottom-32 left-[-10%] h-[460px] w-[460px] rounded-full transition-opacity duration-700 animate-[ambient-drift-b_24s_ease-in-out_infinite] ${
          phase === 'processing' ? 'opacity-95' : 'opacity-55'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(77, 216, 230, 0.12) 0%, rgba(77, 216, 230, 0.03) 45%, transparent 72%)',
        }}
      />

      {/* Live harmonic wave canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
