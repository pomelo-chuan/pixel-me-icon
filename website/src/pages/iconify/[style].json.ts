import type { APIRoute, GetStaticPaths } from 'astro';
import { getRawIconifyJson } from '../../lib/icons';

export const getStaticPaths: GetStaticPaths = () => {
  return [{ params: { style: 'pixel' } }, { params: { style: 'smooth' } }];
};

export const GET: APIRoute = ({ params }) => {
  const style = params.style;
  if (style !== 'pixel' && style !== 'smooth') {
    return new Response('Not found', { status: 404 });
  }
  return new Response(getRawIconifyJson(style), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
