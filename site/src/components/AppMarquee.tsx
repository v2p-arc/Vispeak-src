import type { Locale } from '@/lib/dictionary'

const MARQUEE_ITEMS_RU = [
  'VS Code',
  'Telegram',
  'Notion',
  'Obsidian',
  'Slack',
  'Chrome',
  'Terminal',
  'Discord',
  'GigaAM v4',
  'Zapformer',
  'Parakeet Ultra 0.6B',
  'Whisper Large v3',
  'Silero VAD',
  'Rust + Tauri 2',
  'Wayland & X11',
]

const MARQUEE_ITEMS_EN = [
  'VS Code',
  'Telegram',
  'Notion',
  'Obsidian',
  'Slack',
  'Chrome',
  'Terminal',
  'Discord',
  'GigaAM v4',
  'Zapformer',
  'Parakeet Ultra 0.6B',
  'Whisper Large v3',
  'Silero VAD',
  'Rust + Tauri 2',
  'Wayland & X11',
]

export function AppMarquee({ locale }: { locale: Locale }) {
  const items = locale === 'ru' ? MARQUEE_ITEMS_RU : MARQUEE_ITEMS_EN
  const doubled = [...items, ...items]

  return (
    <div
      aria-label={locale === 'ru' ? 'Совместимые программы и движки' : 'Compatible apps and engines'}
      className="marquee-wrap shrink-0 border-y border-border bg-surface/60 py-3.5 overflow-hidden"
    >
      <div className="marquee-mask mx-auto max-w-[1440px] overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-6">
          {doubled.map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-6">
              <span className="font-mono text-xs font-medium tracking-wide text-secondary whitespace-nowrap sm:text-sm">
                {item}
              </span>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent/65" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
