import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../globals.css'
import { HtmlShell } from '@/components/HtmlShell'

export const metadata: Metadata = {
  metadataBase: new URL('https://vispeak.v2p.su'),
  title: 'Vispeak — Offline Voice Dictation for Windows and Linux',
  description:
    'Press Ctrl+Space, speak, and transcribe locally on your PC into any active window. 16 local models, zero cloud, no subscription.',
  alternates: {
    canonical: '/en',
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
    title: 'Vispeak — Offline Voice Dictation for Windows and Linux',
    description:
      'Local speech recognition built with Rust and Tauri. Press a hotkey, speak, and paste text directly into any app.',
    url: 'https://vispeak.v2p.su/en',
    siteName: 'Vispeak',
    locale: 'en_US',
    type: 'website',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vispeak — Offline Voice Dictation for Windows and Linux',
    description:
      'Press Ctrl+Space, speak, and transcribe locally on your PC into any active window.',
    images: ['/opengraph-image'],
  },
}

export default function EnLayout({ children }: { children: ReactNode }) {
  return <HtmlShell lang="en">{children}</HtmlShell>
}
