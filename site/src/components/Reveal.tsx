'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export function Reveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: ReactNode
  delayMs?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -32px 0px',
      },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const style = {
    '--reveal-delay': `${delayMs}ms`,
  } as CSSProperties

  return (
    <div
      ref={ref}
      style={style}
      className={`reveal-item ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
