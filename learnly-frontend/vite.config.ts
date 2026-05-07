import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Learnly',
        short_name: 'Learnly',
        description: 'AI-powered learning for every Indian student',
        theme_color: '#2D6A4F',
        background_color: '#FAF9F6',
        display: 'standalone',
        icons: [
          {
            src: 'assets/icons/logo-icon.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'assets/icons/logo-icon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
