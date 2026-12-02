import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['images/*.webp', 'images/*.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Ôn Thi GPLX Hạng B - 600 Câu Hỏi 2025',
        short_name: 'Ôn Thi GPLX B',
        description: 'Ứng dụng ôn thi sát hạch giấy phép lái xe hạng B (600 câu hỏi Cục CSGT 2025), thi thử, học mẹo, hoạt động offline.',
        theme_color: '#2563eb',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,json}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
});
