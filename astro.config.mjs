// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/**
 * SITE_URL wird beim späteren Deployment gesetzt (z. B. https://it-pruefungskompass.netlify.app).
 * Lokal reicht der Standardwert. Die URL wird für Sitemap, Canonical-Links und strukturierte Daten genutzt.
 */
const SITE_URL = process.env.SITE_URL ?? 'http://localhost:4321';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [mdx(), sitemap({ i18n: undefined })],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
  },
  devToolbar: { enabled: false },
});
