import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function normalizeBasePath(value: string): string {
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

function normalizePrefix(value: string): string {
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`;
  return withLeadingSlash.replace(/\/$/, '');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const appBasePath = normalizeBasePath(env.VITE_BASE_PATH || '/');
  const liveApiOrigin = env.VITE_DEV_API_ORIGIN || 'https://example.org';
  const liveApiPrefix = normalizePrefix(env.VITE_DEV_API_PREFIX || '/apps/familyhub');

  return {
    base: mode === 'production' ? appBasePath : '/',
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            // Der Strichcode-Leser wird erst mit dem Scanner geladen.
            if (id.includes('zxing-wasm')) return 'barcode-reader';
            // Die 3D-Technik wird erst auf der Golfbahn geladen.
            if (id.includes('/three/')) return 'three';
            if (id.includes('@mui') || id.includes('@emotion')) return 'mui-vendor';
            if (id.includes('@tanstack')) return 'query-vendor';
            if (id.includes('react')) return 'react-vendor';
            return 'vendor';
          }
        }
      }
    },
    server: {
      proxy: {
        '/api/v1': {
          target: liveApiOrigin,
          changeOrigin: true,
          headers: { Connection: 'close' },
          secure: true,
          cookieDomainRewrite: '',
          cookiePathRewrite: '/',
          rewrite: path => `${liveApiPrefix}${path}`,
          configure: proxy => {
            proxy.on('proxyRes', proxyResponse => {
              const cookies = proxyResponse.headers['set-cookie'];
              if (cookies) {
                proxyResponse.headers['set-cookie'] = cookies.map((cookie: string) => cookie
                  .replace(/;\s*Secure/gi, '')
                  .replace(/SameSite=None/gi, 'SameSite=Lax'));
              }
            });
          }
        }
      }
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon-v2.svg', 'apple-touch-icon-v2.png', 'notification-events.js', 'games/sternhafen/*.webp', 'game-art/*.webp'],
        manifest: {
          id: appBasePath,
          name: 'FamilyHub',
          short_name: 'FamilyHub',
          description: 'Der gemeinsame Familienalltag auf einen Blick.',
          lang: 'de',
          dir: 'ltr',
          theme_color: '#3F5E4C',
          background_color: '#F2EEE4',
          display: 'standalone',
          orientation: 'any',
          categories: ['lifestyle', 'productivity'],
          start_url: appBasePath,
          scope: appBasePath,
          /* Android: Rezeptseite teilen, FamilyHub öffnet den Rezept-Magneten. */
          share_target: { action: `${appBasePath}meals`, method: 'GET', params: { title: 'title', text: 'text', url: 'url' } },
          /* PNG für Android-Startbildschirm, eigenes Vollflächen-Icon für runde und eckige Masken. */
          icons: [
            { src: 'icon-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: 'icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'maskable-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: 'maskable-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        },
        workbox: {
          navigateFallback: 'index.html',
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}', 'games/safari/**/*.{webp,mp3}'],
          importScripts: ['notification-events.js'],
          // Beim ersten Mal geladen, danach auch ohne Netz da: Strichcode-Leser und Golfbahn.
          runtimeCaching: [
            { urlPattern: /\/assets\/zxing_reader-[^/]+\.wasm$/, handler: 'CacheFirst', options: { cacheName: 'barcode-reader', expiration: { maxEntries: 6 } } },
            { urlPattern: /\/assets\/(?:riesenmuehle|ballonkueste|muehlenbucht)-[^/]+\.bin$/, handler: 'CacheFirst', options: { cacheName: 'golf-course', expiration: { maxEntries: 6 } } }
          ]
        }
      })
    ]
  };
});
