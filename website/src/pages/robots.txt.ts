import type { APIRoute } from 'astro';
import { withBase } from '../lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(withBase('sitemap.xml'), site);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`);
};
