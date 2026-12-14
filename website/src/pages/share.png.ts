import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { PROJECT_META, renderIconSvg } from '../lib/icons';

export const GET: APIRoute = async () => {
  const samples = ['sun', 'gamepad', 'clock', 'heart', 'camera', 'globe', 'paw', 'rocket', 'music'];
  const rows = (['pixel', 'smooth'] as const).map((style, row) => {
    const icons = samples.map((name, index) => {
      const icon = renderIconSvg(name, { style, size: 80 });
      return `<g transform="translate(${80 + 120 * index}, ${80 + 390 * row})">${icon}</g>`;
    });
    return icons.join('');
  });
  const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" color="#a0d5b6">
    <rect width="1200" height="630" fill="#16231e"/>
    ${rows.join('')}
    <g text-anchor="middle" font-family="sans-serif" fill="#f7f5ed">
      <text x="600" y="330" font-size="116" font-weight="bold">${PROJECT_META.displayName}</text>
      <text x="600" y="399" font-size="38">${PROJECT_META.iconCount} icons · 16×16 · Pixel &amp; Smooth</text>
    </g>
  </svg>`;
  const png = await sharp(Buffer.from(banner)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
