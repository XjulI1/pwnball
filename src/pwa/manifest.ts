import type { ManifestOptions } from 'vite-plugin-pwa'
import { THEME_BACKGROUND, THEME_COLOR } from '../theme.ts'

/** Web app manifest given to `VitePWA`; its icons are generated into `public/` by `pnpm generate-pwa-assets`. */
export const manifest: Partial<ManifestOptions> = {
  id: './',
  name: 'Pwnball',
  short_name: 'Pwnball',
  description: 'Flipper au thème hacker : pirate le réseau, enchaîne les intrusions et monte jusqu’à Root.',
  lang: 'fr',
  dir: 'ltr',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: THEME_BACKGROUND,
  theme_color: THEME_COLOR,
  icons: [
    { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}
