import { defineConfig } from 'vite'
import { helpPlugin } from './build/help.ts'
import { featureCss } from './build/feature-css.ts'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  build: { target: 'safari16.4' },
  plugins: [
    featureCss,
    helpPlugin,
    react(),
    tailwind(),
    VitePWA({
      strategies: 'generateSW',
      registerType: 'prompt',
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Sinyuk Shortcuts',
        short_name: 'Shortcuts',
        description: 'A personal collection of local creative tools.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        icons: [
          ...[192, 512].map((size) => ({
            src: `/icons/${size}.png`,
            sizes: `${size}x${size}`,
            type: 'image/png',
          })),
          { src: '/icons/maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /\/assets\/false-color-[\w.-]+\.gz$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'false-color-luts',
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 4 },
            },
          },
        ],
        globPatterns: ['**/*.{js,css,html,png}'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/(assets|icons)\//, /\.[^/?]+(?:\?|$)/],
      },
    }),
  ],
})
