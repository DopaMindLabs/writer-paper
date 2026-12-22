import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const icons = [
  { src: 'paper-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: 'paper-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: 'paper-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

const appIcons: Plugin = {
  name: 'paper-web-icons',
  transformIndexHtml() {
    return [
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' } },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'Writer Paper' } },
    ];
  },
  async generateBundle() {
    const { createCanvas, loadImage } = await import('@napi-rs/canvas');
    const mark = await loadImage('desktop/icons/icon.png');
    for (const icon of [...icons, {src: 'apple-touch-icon.png', sizes: '180x180', purpose: 'any'}]) {
      const size = parseInt(icon.sizes, 10);
      const canvas = createCanvas(size, size);
      const context = canvas.getContext('2d');
      const pad = icon.purpose === 'maskable' ? 64 : 0;
      context.fillStyle = '#243731';
      context.fillRect(0, 0, size, size);
      context.drawImage(mark, pad, pad, size - pad * 2, size - pad * 2);
      this.emitFile({ type: 'asset', fileName: icon.src, source: canvas.toBuffer('image/png') });
    }
  },
};

export function webPlugins() {
  return [appIcons, VitePWA({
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
      icons,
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
