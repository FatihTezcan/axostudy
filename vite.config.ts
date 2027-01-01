import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base ensures assets work both at root domains (Vercel/Netlify/Cloudflare)
// and on repository subpaths (e.g. GitHub Pages /axostudy/)
export default defineConfig({
  base: './',
  plugins: [react()],
  // Geliştirmede sunucu (server/) ayrı çalışır
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
});
