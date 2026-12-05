import type { APIRoute } from 'astro';

/** robots.txt mit der beim Build gesetzten SITE_URL (siehe astro.config.mjs). */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('/sitemap-index.xml', site).toString();
  return new Response(`User-agent: *\nAllow: /\nDisallow: /fortschritt\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
