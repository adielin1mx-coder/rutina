import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/rutina/',
  // Para migraciones: lo registrado antes de esta compilación usa el formato anterior.
  define: { __BUILD_TS__: JSON.stringify(Date.now()) },
  plugins: [
    react(),
    tailwindcss(),
    // Service worker: la app abre sin conexión en el gimnasio. Usa el manifest de public/.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,webmanifest}'],
        globIgnores: ['**/*cyrillic*', '**/*vietnamese*'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: {
    rollupOptions: {
      output: {
        // Librerías en archivos aparte: se cachean entre despliegues y el chunk de la app queda chico.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // Solo la raíz del paquete: "@base-ui/react/..." también tiene un segmento "react" y
          // meterlo aquí creaba una dependencia circular entre chunks (página en blanco en producción).
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react';
          if (/node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion';
          if (id.includes('animejs')) return 'anime';
          if (id.includes('@base-ui') || id.includes('@floating-ui') || id.includes('sonner')) return 'ui';
        },
      },
    },
  },
});
