import type { APIRoute } from 'astro';

/** robots.txt generated from the configured site URL so the sitemap link is always absolute. */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('/sitemap-index.xml', site ?? 'https://questcalm.example').toString();
  return new Response(`User-agent: *\nAllow: /\nDisallow: /404\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
