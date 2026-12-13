import type { APIRoute, GetStaticPaths } from 'astro';
import { getDocsList, getRawDocMarkdown } from '../../lib/docs';

export const getStaticPaths: GetStaticPaths = () => {
  return getDocsList('en').map((doc) => ({
    params: { slug: doc.slug },
  }));
};

export const GET: APIRoute = ({ params }) => {
  const slug = params.slug;
  if (!slug) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(getRawDocMarkdown(slug, 'en'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
