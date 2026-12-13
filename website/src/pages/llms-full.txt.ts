import type { APIRoute } from 'astro';
import { buildLlmsFullTxt } from '../lib/llms';

export const GET: APIRoute = ({ site }) => {
  return new Response(buildLlmsFullTxt(site, 'en'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
