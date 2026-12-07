import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const site = process.env.SITE_URL || undefined;
const base = process.env.BASE_PATH || '/';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  // Domyślnie buduje czystą stronę statyczną do ./dist.
  // Gdy w przyszłości dodasz backend/API lub dynamiczne widoki,
  // zainstaluj `@astrojs/node` i przełącz `output: 'server'` (lub hybrydowo z `export const prerender = false`).
  output: 'static',
  build: {
    // Zawsze zewnętrzne arkusze CSS — umożliwia restrykcyjne CSP (`style-src 'self'`) bez `unsafe-inline`.
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
