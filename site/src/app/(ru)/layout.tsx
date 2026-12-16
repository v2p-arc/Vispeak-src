import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../globals.css'
import { HtmlShell } from '@/components/HtmlShell'

export const metadata: Metadata = {
  metadataBase: new URL('https://vispeak.v2p.su'),
  title: 'Vispeak — офлайн-диктовка для Windows и Linux',
  description:
    'Нажмите Ctrl+Space, говорите — текст распознаётся локально на вашем ПК и вставляется в любое окно. 16 моделей, без облака и подписки.',
  alternates: {
    canonical: '/',
    languages: {
      ru: '/',
      en: '/en',
      'x-default': '/',
    },
  },
  icons: {
    icon: '/vispeak-icon.png',
    apple: '/vispeak-icon.png',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Vispeak — офлайн-диктовка для Windows и Linux',
    description:
      'Локальное распознавание речи на Rust и Tauri. Нажмите горячую клавишу, говорите — текст вставляется в активное окно.',
    url: 'https://vispeak.v2p.su/',
    siteName: 'Vispeak',
    locale: 'ru_RU',
    type: 'website',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vispeak — офлайн-диктовка для Windows и Linux',
    description:
      'Нажмите Ctrl+Space, говорите — текст распознаётся локально на вашем ПК и вставляется в любое окно.',
    images: ['/opengraph-image'],
  },
}

export default function RuLayout({ children }: { children: ReactNode }) {
  return <HtmlShell lang="ru">{children}</HtmlShell>
}
