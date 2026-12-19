import type { APIRoute } from 'astro';
import { getDocsList } from '../lib/docs';
import { CATEGORIES, ICONS } from '../lib/icons';
import { LOCALES, localePath } from '../lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const entries = LOCALES.flatMap((locale) => {
    const guides = getDocsList(locale).map(({ slug }) => `docs/${slug}`);
    const details = ICONS.map(({ name }) => `icons/${name}`);
    const categories = CATEGORIES.map(({ id }) => `categories/${id}`);
    return ['', 'icons', 'docs', 'docs/demo/icon-string', ...guides, ...categories, ...details].map((path) => {
      const url = new URL(localePath(locale, path), site);
      return `  <url><loc>${url.href.replaceAll('&', '&amp;')}</loc></url>`;
    });
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
