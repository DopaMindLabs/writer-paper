import { VitePWA } from 'vite-plugin-pwa';

export function webPlugins() {
  return [VitePWA({
    injectRegister: false,
    registerType: 'prompt',
    manifest: {
      id: '/',
      name: 'Writer Paper',
      short_name: 'Paper',
      description: 'Sketch, write and organise handwritten pages offline.',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      icons: [
        { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: 'icon-monochrome.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'monochrome' },
      ],
    },
    workbox: {
      cacheId: 'writer-paper',
      globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
      navigateFallback: 'index.html',
      navigateFallbackAllowlist: [/^\/(?:index\.html)?(?:\?.*)?$/],
      clientsClaim: true,
      // Let the browser activate updates once every old editor window closes.
      skipWaiting: false,
    },
  })];
}
