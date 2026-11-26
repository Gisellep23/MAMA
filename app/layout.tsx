import type { Metadata, Viewport } from 'next'
import './globals.css'

// Brand fonts load from Google Fonts in the browser, so a font-server hiccup can never fail a build.
const FONTS =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700&display=swap'

export const metadata: Metadata = {
  title: { default: 'MAMA — One platform. Every chapter.', template: '%s · MAMA' },
  description:
    "MAMA is a women's health and motherhood platform: cycle, fertility, pregnancy, postpartum and family life, with a personal AI assistant.",
  applicationName: 'MAMA',
  appleWebApp: { capable: true, title: 'MAMA', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4ece7' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1312' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>{children}</body>
    </html>
  )
}
