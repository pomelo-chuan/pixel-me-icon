import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const assets = {
  'main.js': ['demo/icon-string/main.js', 'text/javascript'],
  'style.css': ['demo/icon-string/style.css', 'text/css'],
  'matter.min.js': ['node_modules/matter-js/build/matter.min.js', 'text/javascript'],
} as const;

export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(assets).map(([asset, [file, type]]) => ({ params: { asset }, props: { file, type } }));

export const GET: APIRoute = async ({ props: { file, type } }) =>
  new Response(await readFile(resolve('..', file), 'utf8'), {
    headers: { 'Content-Type': type + '; charset=utf-8' },
  });
