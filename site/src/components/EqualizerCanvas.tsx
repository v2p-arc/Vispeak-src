'use client'

import { useEffect, useRef } from 'react'
import type { EqualizerStyleId } from '@/lib/dictionary'

export type EqualizerMode = 'idle' | 'recording' | 'processing' | 'pasted'

interface EqualizerCanvasProps {
  style: EqualizerStyleId
  mode: EqualizerMode
  accentRgb: [number, number, number]
  maxHeight?: number
  barCount?: number
  className?: string
}

interface SoftParticle {
  x: number
  y: number
  vx: number
  vy: number
  baseSize: number
  baseAlpha: number
  seed: number
  angle: number
}

function createParticles(count: number, w: number, h: number): SoftParticle[] {
  return Array.from({ length: count }, (_, idx) => ({
    x: ((idx * 37) % Math.max(1, w)),
    y: ((idx * 23) % Math.max(1, h)),
    vx: (((idx % 5) - 2) * 0.1),
    vy: ((((idx + 2) % 5) - 2) * 0.1),
    baseSize: 1.0 + (idx % 4) * 0.35,
    baseAlpha: 0.35 + (idx % 4) * 0.12,
    seed: idx * 1.37,
    angle: (idx * Math.PI * 2) / Math.max(1, count),
  }))
}

function getSyntheticVoiceLevel(timeSec: number, mode: EqualizerMode): number {
  if (mode === 'processing') return 0.35
  if (mode === 'pasted') return 0.14
  if (mode === 'idle') return 0.04
  // Natural speech cadence: syllable bursts + brief pauses
  const phrase = 0.5 + 0.5 * Math.sin(timeSec * 1.45)
  const syllable = 0.5 + 0.5 * Math.sin(timeSec * 8.2 + Math.cos(timeSec * 3.1))
  const micro = 0.5 + 0.5 * Math.cos(timeSec * 14.5)
  const gate = phrase > 0.18 ? 1 : 0.22
  return Math.min(0.95, (0.18 + syllable * 0.52 + micro * 0.22) * gate)
}

function resolveColor(mode: EqualizerMode, accentRgb: [number, number, number]): [number, number, number] {
  if (mode === 'processing') return [77, 216, 230]
  if (mode === 'pasted') return [126, 212, 145]
  return accentRgb
}

export function EqualizerCanvas({
  style,
  mode,
  accentRgb,
  maxHeight = 28,
  barCount = 38,
  className = 'w-full h-full block',
}: EqualizerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const modeRef = useRef<EqualizerMode>(mode)
  const accentRef = useRef<[number, number, number]>(accentRgb)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    accentRef.current = accentRgb
  }, [accentRgb])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animationFrameId = 0
    let heights: number[] = []
    let particles: SoftParticle[] = []
    let phase = 0
    let lastTime = performance.now()

    const drawFrame = (now: number, isStatic: boolean) => {
      const dt = isStatic ? 0.016 : Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      const timeSec = isStatic ? 2.4 : now / 1000

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const wCss = Math.max(12, Math.floor(rect.width))
      const hCss = Math.max(12, Math.floor(rect.height))
      const wPhys = Math.round(wCss * dpr)
      const hPhys = Math.round(hCss * dpr)

      if (canvas.width !== wPhys || canvas.height !== hPhys) {
        canvas.width = wPhys
        canvas.height = hPhys
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const currentMode = modeRef.current
      const [r, g, b] = resolveColor(currentMode, accentRef.current)
      const rawLevel = getSyntheticVoiceLevel(timeSec, currentMode)
      const isPulse = currentMode === 'processing'
      const alphaScale = currentMode === 'idle' ? 0.45 : 1

      if (style === 'spectrum') {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, wPhys, hPhys)

        const barWidthPx = Math.max(2, Math.round(2.0 * dpr))
        const gapPx = Math.max(2, Math.round(3.5 * dpr))
        const pitchPx = barWidthPx + gapPx
        const count = Math.min(barCount, Math.max(6, Math.floor((wPhys - Math.round(4 * dpr)) / pitchPx)))
        const totalWPx = count * barWidthPx + (count - 1) * gapPx
        const startXPx = Math.floor((wPhys - totalWPx) / 2)
        const centerYPx = Math.floor(hPhys / 2)

        if (heights.length !== count) {
          heights = new Array(count).fill(3 * dpr)
        }

        const maxHPx = Math.round(maxHeight * dpr)
        const minHPx = Math.max(3, Math.round(3 * dpr))
        const radiusPx = Math.min(barWidthPx / 2, Math.round(1.5 * dpr))

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alphaScale})`

        for (let i = 0; i < count; i++) {
          const noise1 = Math.sin(timeSec * 4.5 + i * 0.73)
          const noise2 = Math.cos(timeSec * 2.8 - i * 0.41)
          const variation = 0.5 + 0.5 * ((noise1 + noise2) * 0.5)
          const livingBase = isPulse ? 0.25 : 0.06 + 0.05 * Math.sin(timeSec * 3.0 + i * 1.3)
          const activeLevel = isPulse
            ? 0.35 + 0.15 * variation
            : Math.max(livingBase, rawLevel * (0.55 + 0.45 * variation))
          const targetHeight = minHPx + (maxHPx - minHPx) * activeLevel

          if (isStatic) {
            heights[i] = targetHeight
          } else {
            const speed = targetHeight > heights[i] ? 18.0 : 5.0
            heights[i] += (targetHeight - heights[i]) * Math.min(1.0, speed * dt)
          }

          const hBarPx = Math.max(minHPx, Math.round(heights[i]))
          const xPx = startXPx + i * pitchPx
          const yPx = Math.floor(centerYPx - hBarPx / 2)

          ctx.beginPath()
          ctx.roundRect(xPx, yPx, barWidthPx, hBarPx, radiusPx)
          ctx.fill()
        }
      } else if (style === 'spectrum_wave') {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, wPhys, hPhys)

        const waveSpeed = 2.8 + rawLevel * 4.8
        phase += waveSpeed * dt

        const barWidthPx = Math.max(1, Math.round(1.6 * dpr))
        const gapPx = Math.max(2, Math.round(2.6 * dpr))
        const pitchPx = barWidthPx + gapPx
        const count = Math.max(6, Math.floor((wPhys - Math.round(4 * dpr)) / pitchPx))
        const totalWPx = count * barWidthPx + (count - 1) * gapPx
        const startXPx = Math.floor((wPhys - totalWPx) / 2)
        const centerYPx = Math.floor(hPhys / 2)

        if (heights.length !== count) {
          heights = new Array(count).fill(3 * dpr)
        }

        const maxHPx = Math.round(maxHeight * dpr)
        const minHPx = Math.max(2, Math.round(2.5 * dpr))
        const radiusPx = Math.min(barWidthPx / 2, 1.5 * dpr)

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alphaScale})`

        for (let i = 0; i < count; i++) {
          const xPx = startXPx + i * pitchPx
          const normX = i / count
          const w1 = Math.sin(normX * Math.PI * 2.8 - phase)
          const w2 = Math.sin(normX * Math.PI * 5.2 - phase * 1.55 + 1.2)
          const w3 = Math.cos(normX * Math.PI * 1.6 - phase * 0.75)
          const waveShape = (w1 * 0.5 + w2 * 0.3 + w3 * 0.2 + 1.0) * 0.5
          const flowEnvelope = 0.15 + 0.85 * waveShape

          const j1 = Math.sin(phase * 2.3 + i * 1.57)
          const j2 = Math.cos(phase * 1.5 - i * 2.31)
          const j3 = Math.sin(phase * 3.7 + i * 3.19)
          const barTexture = 0.35 + 0.65 * (0.5 + 0.28 * j1 + 0.14 * j2 + 0.08 * j3)

          const idleBaseline = minHPx + Math.round(1.0 * dpr) * (0.5 + 0.5 * Math.sin(normX * Math.PI * 2.0 - phase * 0.6))
          const voiceModulation = rawLevel * flowEnvelope * barTexture
          const targetHeight = idleBaseline + (maxHPx - idleBaseline) * Math.min(1.0, voiceModulation * 1.25)

          if (isStatic) {
            heights[i] = targetHeight
          } else {
            const speed = targetHeight > heights[i] ? 22.0 : 6.5
            heights[i] += (targetHeight - heights[i]) * Math.min(1.0, speed * dt)
          }

          const barHPx = Math.max(minHPx, Math.round(heights[i]))
          const yPx = Math.floor(centerYPx - barHPx / 2)

          ctx.beginPath()
          ctx.roundRect(xPx, yPx, barWidthPx, barHPx, radiusPx)
          ctx.fill()
        }
      } else if (style === 'neon_threads') {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
        ctx.clearRect(0, 0, wCss, hCss)

        const centerY = hCss / 2
        const maxAmp = maxHeight * 0.52
        const amp = 3 + (maxAmp - 3) * (0.12 + rawLevel * 0.88)
        const points = 36
        const dx = wCss / (points - 1)

        ctx.beginPath()
        for (let i = 0; i < points; i++) {
          const x = i * dx
          const normX = i / (points - 1)
          const y = centerY + Math.sin(normX * Math.PI * 2.8 + timeSec * 3.2) * (amp * 0.8) * Math.sin(normX * Math.PI)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.38 * alphaScale})`
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.stroke()

        ctx.beginPath()
        for (let i = 0; i < points; i++) {
          const x = i * dx
          const normX = i / (points - 1)
          const y = centerY + Math.sin(normX * Math.PI * 2.2 - timeSec * 4.0 + 1.2) * amp * Math.sin(normX * Math.PI)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alphaScale})`
        ctx.lineWidth = 2.0
        ctx.lineCap = 'round'
        ctx.stroke()

        const headX = (timeSec * 50) % wCss
        const headNorm = headX / wCss
        const headY = centerY + Math.sin(headNorm * Math.PI * 2.2 - timeSec * 4.0 + 1.2) * amp * Math.sin(headNorm * Math.PI)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alphaScale})`
        ctx.beginPath()
        ctx.arc(headX, headY, 2.2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // 'particles'
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
        ctx.clearRect(0, 0, wCss, hCss)

        if (particles.length !== 32) {
          particles = createParticles(32, wCss, hCss)
        }

        for (const p of particles) {
          if (!isStatic) {
            const driftX = Math.sin(p.seed + timeSec * 1.2) * 0.18
            const driftY = Math.cos(p.seed + timeSec * 0.9) * 0.18
            const swell = rawLevel * 0.45
            p.vx += (driftX + Math.cos(p.angle) * swell - p.vx * 0.08) * dt * 30
            p.vy += (driftY + Math.sin(p.angle) * swell - p.vy * 0.08) * dt * 30

            const speed = Math.hypot(p.vx, p.vy)
            const maxSpeed = 0.8 + rawLevel * 1.8
            if (speed > maxSpeed) {
              p.vx = (p.vx / speed) * maxSpeed
              p.vy = (p.vy / speed) * maxSpeed
            }

            p.x += p.vx * dt * 50
            p.y += p.vy * dt * 50

            if (p.x < 0) p.x = wCss
            if (p.x > wCss) p.x = 0
            if (p.y < 0) p.y = hCss
            if (p.y > hCss) p.y = 0
          }

          const currentSize = p.baseSize * (1.0 + rawLevel * 0.5)
          const alpha = Math.min(0.95, p.baseAlpha + rawLevel * 0.35) * alphaScale
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, currentSize, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    if (reducedMotion) {
      drawFrame(performance.now(), true)
      return
    }

    const renderLoop = (now: number) => {
      drawFrame(now, false)
      animationFrameId = requestAnimationFrame(renderLoop)
    }

    animationFrameId = requestAnimationFrame(renderLoop)
    return () => cancelAnimationFrame(animationFrameId)
  }, [style, maxHeight, barCount])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${className} ${mode === 'processing' ? 'opacity-85' : ''}`}
    />
  )
}
