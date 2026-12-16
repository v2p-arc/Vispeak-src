import { Golos_Text, JetBrains_Mono } from 'next/font/google'
import type { ReactNode } from 'react'
import { ThemeProvider } from './ThemeProvider'

const golosText = Golos_Text({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-golos-text',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

const THEME_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(location.search);if(p.get('embed')==='1'){document.documentElement.dataset.theme='dark';return;}var s=localStorage.getItem('vispeak-site-theme');if(s==='light'||s==='dark'){document.documentElement.dataset.theme=s;}}catch(e){}})();`

export function HtmlShell({ lang, children }: { lang: 'ru' | 'en'; children: ReactNode }) {
  return (
    <html
      lang={lang}
      data-theme="dark"
      data-accent="orange"
      suppressHydrationWarning
      className={`${golosText.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-window text-primary font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
