import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../..');

interface IconSourceRecord {
  name: string;
  label: string;
  group: string;
}

interface IconifyCollection {
  prefix: string;
  width: number;
  height: number;
  icons: Record<string, { body: string }>;
}

export interface IconEntry {
  name: string;
  camelName: string;
  group: string;
  label: string;
  pixelBody: string;
  smoothBody: string;
  iconifyPixel: string;
  iconifySmooth: string;
  tailwindPixel: string;
  tailwindSmooth: string;
  swiftPixel: string;
  swiftSmooth: string;
  androidPixel: string;
  androidSmooth: string;
}

export interface CategoryInfo {
  id: string;
  label: string;
  count: number;
  names: string[];
}

function readRepoFile(relativePath: string): string {
  return readFileSync(resolve(REPO_ROOT, relativePath), 'utf8');
}

function toSnakeCase(name: string): string {
  return name.replaceAll('-', '_');
}

function toCamelCase(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function formatGroupLabel(group: string): string {
  if (group === 'ai') return 'AI';
  return group
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

const rootPkg = JSON.parse(readRepoFile('package.json')) as {
  name: string;
  version: string;
  description: string;
};

const rawPixelJson = readRepoFile('dist/iconify/pixel.json');
const rawSmoothJson = readRepoFile('dist/iconify/smooth.json');
const pixelCollection = JSON.parse(rawPixelJson) as IconifyCollection;
const smoothCollection = JSON.parse(rawSmoothJson) as IconifyCollection;

// Single source of truth: read icon names, labels, and groups directly from src/icons/*.json.
const iconsDir = resolve(REPO_ROOT, 'src/icons');
const sourceRecords: IconSourceRecord[] = readdirSync(iconsDir)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => JSON.parse(readFileSync(resolve(iconsDir, file), 'utf8')) as IconSourceRecord);

const groupBuckets = new Map<string, string[]>();
const icons: IconEntry[] = sourceRecords.map((src) => {
  const { name, group, label } = src;
  const pixel = pixelCollection.icons[name];
  const smooth = smoothCollection.icons[name];
  if (!pixel || !smooth) {
    throw new Error(`Missing compiled Iconify entry for "${name}". Run "npm run build" first.`);
  }

  const list = groupBuckets.get(group) ?? [];
  list.push(name);
  groupBuckets.set(group, list);

  const camelName = toCamelCase(name);
  const snake = toSnakeCase(name);

  return {
    name,
    camelName,
    group,
    label,
    pixelBody: pixel.body,
    smoothBody: smooth.body,
    iconifyPixel: `pixel-me-icon:${name}`,
    iconifySmooth: `pixel-me-icon-smooth:${name}`,
    tailwindPixel: `icon-[pixel-me-icon--${name}]`,
    tailwindSmooth: `icon-[pixel-me-icon-smooth--${name}]`,
    swiftPixel: `PixelMeIcon(.${camelName})`,
    swiftSmooth: `PixelMeIcon(.${camelName}, style: .smooth)`,
    androidPixel: `pixel_me_icon_${snake}`,
    androidSmooth: `pixel_me_icon_smooth_${snake}`,
  };
});

const categories: CategoryInfo[] = [...groupBuckets.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([id, names]) => ({
    id,
    label: formatGroupLabel(id),
    count: names.length,
    names,
  }));

export const ICON_MAP = new Map<string, IconEntry>(icons.map((item) => [item.name, item]));
export const ICONS = icons;
export const CATEGORIES = categories;

export const PROJECT_META = {
  name: rootPkg.name,
  displayName: 'Pixel Me Icon',
  version: rootPkg.version,
  description: rootPkg.description,
  iconCount: icons.length,
  categoryCount: categories.length,
  npmUrl: `https://www.npmjs.com/package/${rootPkg.name}`,
  repoUrl: 'https://github.com/pomelo-chuan/pixel-me-icon',
};

export function getRawIconifyJson(style: 'pixel' | 'smooth'): string {
  return style === 'pixel' ? rawPixelJson : rawSmoothJson;
}

export function renderIconSvg(
  name: string,
  options: {
    style?: 'pixel' | 'smooth';
    size?: number;
    className?: string;
  } = {},
): string {
  const entry = ICON_MAP.get(name);
  if (!entry) {
    throw new Error(`Unknown icon requested in website template: "${name}"`);
  }
  const style = options.style ?? 'pixel';
  const size = options.size ?? 16;
  const body = style === 'smooth' ? entry.smoothBody : entry.pixelBody;
  const cls = options.className ? ` class="${options.className}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" aria-hidden="true"${cls}>${body}</svg>`;
}
