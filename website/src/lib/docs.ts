import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { REPO_ROOT } from './icons';
import {
  DEFAULT_LOCALE,
  getUi,
  LOCALE_META,
  localePath,
  withBase,
  type Locale,
} from './i18n';

export { withBase };

export interface DocMeta {
  slug: string;
  file: string;
  title: string;
  shortTitle: string;
  section: 'Integrations' | 'Reference';
  description: string;
  icon: string;
}

export interface RenderedHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface RenderedDoc {
  meta: DocMeta;
  html: string;
  rawMarkdown: string;
  headings: RenderedHeading[];
  prev: { href: string; label: string } | null;
  next: { href: string; label: string } | null;
}

const DOC_HINTS: Record<
  string,
  {
    order: number;
    section: 'Integrations' | 'Reference';
    shortTitles: Record<Locale, string>;
    icon: string;
  }
> = {
  iconify: {
    order: 1,
    section: 'Integrations',
    shortTitles: {
      en: 'Iconify (Web)',
      'zh-CN': 'Iconify（Web）',
      'zh-TW': 'Iconify（Web）',
      ja: 'Iconify（Web）',
    },
    icon: 'globe',
  },
  tailwind: {
    order: 2,
    section: 'Integrations',
    shortTitles: {
      en: 'Tailwind CSS',
      'zh-CN': 'Tailwind CSS',
      'zh-TW': 'Tailwind CSS',
      ja: 'Tailwind CSS',
    },
    icon: 'sliders',
  },
  ios: {
    order: 3,
    section: 'Integrations',
    shortTitles: {
      en: 'iOS (SwiftUI & UIKit)',
      'zh-CN': 'iOS（SwiftUI 与 UIKit）',
      'zh-TW': 'iOS（SwiftUI 與 UIKit）',
      ja: 'iOS（SwiftUI / UIKit）',
    },
    icon: 'smartphone',
  },
  android: {
    order: 4,
    section: 'Integrations',
    shortTitles: {
      en: 'Android (VectorDrawable)',
      'zh-CN': 'Android（VectorDrawable）',
      'zh-TW': 'Android（VectorDrawable）',
      ja: 'Android（VectorDrawable）',
    },
    icon: 'layers',
  },
  migration: {
    order: 5,
    section: 'Reference',
    shortTitles: {
      en: 'Migration',
      'zh-CN': '迁移指南',
      'zh-TW': '遷移指南',
      ja: 'マイグレーション',
    },
    icon: 'swap',
  },
  changelog: {
    order: 6,
    section: 'Reference',
    shortTitles: { en: 'Changelog', 'zh-CN': 'Changelog', 'zh-TW': 'Changelog', ja: 'Changelog' },
    icon: 'history',
  },
};

function extractTitle(markdown: string, fallback: string): string {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function extractDescription(markdown: string): string {
  const body = markdown.replace(/^#\s+.+\r?\n+/, '');
  const blocks = body.split(/\r?\n\r?\n+/);
  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('|') || trimmed.startsWith('```')) {
      continue;
    }
    return trimmed
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\s+/g, ' ');
  }
  return '';
}

function resolveDocFile(slug: string, locale: Locale): string {
  if (slug === 'changelog') return resolve(REPO_ROOT, 'CHANGELOG.md');
  const localized = resolve(REPO_ROOT, LOCALE_META[locale].docsDir, `${slug}.md`);
  if (existsSync(localized)) return localized;
  return resolve(REPO_ROOT, LOCALE_META[DEFAULT_LOCALE].docsDir, `${slug}.md`);
}

function discoverBaseSlugs(): string[] {
  const baseDir = resolve(REPO_ROOT, LOCALE_META[DEFAULT_LOCALE].docsDir);
  return readdirSync(baseDir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.slice(0, -3))
    .concat('changelog')
    .sort();
}

const BASE_SLUGS = discoverBaseSlugs();
const DOC_SLUGS = new Set(BASE_SLUGS);
const docsCache = new Map<Locale, DocMeta[]>();

export function getDocsList(locale: Locale = DEFAULT_LOCALE): DocMeta[] {
  const cached = docsCache.get(locale);
  if (cached) return cached;

  const items = BASE_SLUGS.map((slug) => {
    const fullPath = resolveDocFile(slug, locale);
    const raw = readFileSync(fullPath, 'utf8');
    const title = extractTitle(raw, slug);
    const description = slug === 'changelog' ? 'Release history and upgrade notes for Pixel Me Icon.' : extractDescription(raw);
    const hint = DOC_HINTS[slug];
    const relFile = fullPath.startsWith(REPO_ROOT)
      ? fullPath.slice(REPO_ROOT.length + 1)
      : `${LOCALE_META[locale].docsDir}/${slug}.md`;

    return {
      order: hint?.order ?? 100,
      meta: {
        slug,
        file: relFile,
        title,
        shortTitle: hint?.shortTitles[locale] ?? title,
        section: hint?.section ?? 'Reference',
        description,
        icon: hint?.icon ?? 'file',
      },
    };
  });

  items.sort((a, b) => a.order - b.order || a.meta.slug.localeCompare(b.meta.slug));
  const list = items.map((item) => item.meta);
  docsCache.set(locale, list);
  return list;
}

export const DOCS_LIST: DocMeta[] = getDocsList(DEFAULT_LOCALE);

export function getDocMeta(slug: string, locale: Locale = DEFAULT_LOCALE): DocMeta | undefined {
  return getDocsList(locale).find((d) => d.slug === slug);
}

export function getRawDocMarkdown(slug: string, locale: Locale = DEFAULT_LOCALE): string {
  if (!DOC_SLUGS.has(slug)) {
    throw new Error(`Unknown doc slug: "${slug}"`);
  }
  const raw = readFileSync(resolveDocFile(slug, locale), 'utf8');
  return slug === 'changelog' ? rewriteRelativeDocLinks(raw, locale, import.meta.env.BASE_URL) : raw;
}

let processorPromise: ReturnType<typeof createMarkdownProcessor> | null = null;

function getProcessor() {
  if (!processorPromise) {
    processorPromise = createMarkdownProcessor({
      syntaxHighlight: 'shiki',
      shikiConfig: {
        themes: {
          light: 'github-light',
          dark: 'github-dark',
        },
        wrap: false,
      },
      gfm: true,
      smartypants: false,
    });
  }
  return processorPromise;
}

function rewriteRelativeDocLinks(markdown: string, locale: Locale, base: string): string {
  return markdown.replace(
    /\]\((?:\.\/)?(?:docs\/)?([a-z0-9-]+)\.md(#[^)]+)?\)/g,
    (match, slug: string, hash: string | undefined) => {
      if (!DOC_SLUGS.has(slug)) return match;
      return `](${localePath(locale, `docs/${slug}`, base)}${hash ?? ''})`;
    },
  );
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^#\s+.+\r?\n+/, '');
}

export async function renderDoc(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
  base = import.meta.env.BASE_URL,
): Promise<RenderedDoc> {
  const list = getDocsList(locale);
  const index = list.findIndex((d) => d.slug === slug);
  if (index === -1) {
    throw new Error(`Unknown doc slug: "${slug}"`);
  }
  const meta = list[index];
  const rawMarkdown = getRawDocMarkdown(slug, locale);
  const transformed = rewriteRelativeDocLinks(stripLeadingH1(rawMarkdown), locale, base);

  const processor = await getProcessor();
  const result = await processor.render(transformed);

  const headings: RenderedHeading[] = (result.metadata.headings ?? [])
    .filter((h) => h.depth >= 2 && h.depth <= 3)
    .map((h) => ({
      depth: h.depth,
      slug: h.slug,
      text: h.text,
    }));

  const ui = getUi(locale);
  const prev =
    index === 0
      ? { href: localePath(locale, 'docs', base), label: ui.docs.overviewNav }
      : {
          href: localePath(locale, `docs/${list[index - 1].slug}`, base),
          label: list[index - 1].shortTitle,
        };

  const next =
    index < list.length - 1
      ? {
          href: localePath(locale, `docs/${list[index + 1].slug}`, base),
          label: list[index + 1].shortTitle,
        }
      : null;

  return {
    meta,
    html: result.code,
    rawMarkdown,
    headings,
    prev,
    next,
  };
}

export async function renderCodeSnippet(code: string, lang: string): Promise<string> {
  const processor = await getProcessor();
  const result = await processor.render(`\`\`\`${lang}\n${code}\n\`\`\``);
  return result.code;
}
