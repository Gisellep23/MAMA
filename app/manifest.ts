import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MAMA — One platform. Every chapter.',
    short_name: 'MAMA',
    description: "Women's health and motherhood, in one place.",
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f4ece7',
    theme_color: '#4f322e',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  }
}
