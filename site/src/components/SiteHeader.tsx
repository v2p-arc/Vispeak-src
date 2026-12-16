'use client'

import Link from 'next/link'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from './ThemeProvider'
import type { SiteDictionary } from '@/lib/dictionary'

export function SiteHeader({ dict }: { dict: SiteDictionary }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-window">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-text"
      >
        {dict.locale === 'ru' ? 'Перейти к содержимому' : 'Skip to content'}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href="#"
            className="flex shrink-0 items-center gap-2 rounded-lg text-primary transition-opacity hover:opacity-90"
          >
            <img
              src="/vispeak-icon.png"
              alt="Vispeak"
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-lg"
            />
            <span className="text-base font-bold tracking-tight whitespace-nowrap">Vispeak</span>
          </a>
        </div>

        <nav className="hidden items-center gap-7 text-sm font-medium text-secondary md:flex">
          <a href="#demo" className="transition-colors hover:text-primary">
            {dict.nav.demo}
          </a>
          <a href="#models" className="transition-colors hover:text-primary">
            {dict.nav.models}
          </a>
          <a href="#privacy" className="transition-colors hover:text-primary">
            {dict.nav.privacy}
          </a>
          <a href="#download" className="transition-colors hover:text-primary">
            {dict.nav.download}
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? dict.nav.themeToLight : dict.nav.themeToDark}
            title={theme === 'dark' ? dict.nav.themeToLight : dict.nav.themeToDark}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-secondary transition-colors hover:border-secondary/60 hover:text-primary"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href={dict.nav.switchLangHref}
            className="flex h-9 items-center justify-center rounded-full border border-border bg-surface px-3 font-mono text-xs font-medium text-primary transition-colors hover:border-secondary/60"
          >
            {dict.nav.switchLangLabel}
          </Link>

          <a
            href="#download"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-accent px-3.5 text-xs font-semibold text-accent-text transition-opacity hover:opacity-90 sm:px-4 sm:text-sm"
          >
            {dict.nav.downloadCta}
          </a>
        </div>
      </div>
    </header>
  )
}
