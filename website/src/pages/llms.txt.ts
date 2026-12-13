import type { APIRoute } from 'astro';
import { buildLlmsTxt } from '../lib/llms';

export const GET: APIRoute = ({ site }) => {
  return new Response(buildLlmsTxt(site, 'en'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
