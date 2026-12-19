import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import { ICONS, REPO_ROOT } from '../../../lib/icons';

export function getStaticPaths() {
  return ['pixel', 'smooth'].flatMap(style =>
    ICONS.map(({ name }) => ({ params: { style, name } }))
  );
}

export const GET: APIRoute = ({ params }) => {
  const file = resolve(REPO_ROOT, 'dist/svg', params.style!, params.name + '.svg');
  return new Response(readFileSync(file, 'utf8'), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};
