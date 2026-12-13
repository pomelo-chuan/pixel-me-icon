import type { APIRoute, GetStaticPaths } from 'astro';
import { getDocsList, getRawDocMarkdown } from '../../../lib/docs';
import { isLocale, NON_DEFAULT_LOCALES } from '../../../lib/i18n';

export const getStaticPaths: GetStaticPaths = () => {
  return NON_DEFAULT_LOCALES.flatMap((locale) =>
    getDocsList(locale).map((doc) => ({
      params: { locale, slug: doc.slug },
    })),
  );
};

export const GET: APIRoute = ({ params }) => {
  const { locale, slug } = params;
  if (!isLocale(locale) || !slug) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(getRawDocMarkdown(slug, locale), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
