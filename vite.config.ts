import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({ plugins: [react(), VitePWA({ registerType: 'prompt', includeAssets: ['favicon.svg'], manifest: { name: 'PlayKids', short_name: 'PlayKids', description: 'Brincar, descobrir e aprender', theme_color: '#fff8ed', background_color: '#fff8ed', display: 'standalone', start_url: '/', icons: [{ src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }] }, workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'], navigateFallback: 'index.html' } })] });
