import type { APIRoute, GetStaticPaths } from 'astro';
import { isLocale, NON_DEFAULT_LOCALES } from '../../lib/i18n';
import { buildLlmsFullTxt } from '../../lib/llms';

export const getStaticPaths: GetStaticPaths = () => {
  return NON_DEFAULT_LOCALES.map((locale) => ({ params: { locale } }));
};

export const GET: APIRoute = ({ params, site }) => {
  const locale = params.locale;
  if (!isLocale(locale)) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(buildLlmsFullTxt(site, locale), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
