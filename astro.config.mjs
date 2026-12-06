// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import { temperamentReview } from './src/data/temperament.ts';

/**
 * The canonical site URL drives canonical links, Open Graph URLs and the sitemap.
 * Set SITE_URL in `.env` before deploying (see `.env.example`).
 * `.example` is a reserved TLD, so an unconfigured build can never point at a real domain.
 */
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = SITE_URL || 'https://questcalm.example';

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    react(),
    sitemap({
      // The temperament reflection stays out of the sitemap until it has been professionally reviewed.
      filter: (page) => !page.includes('/404') && (temperamentReview === 'approved' || !page.includes('/discover-yourself')),
      changefreq: 'monthly',
    }),
  ],
  image: {
    responsiveStyles: true,
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  vite: {
    build: {
      // three.js is code-split into its own lazily loaded chunk
      chunkSizeWarningLimit: 700,
    },
  },
});
