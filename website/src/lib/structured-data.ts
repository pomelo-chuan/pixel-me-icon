import { getUi, localePath, LOCALE_META, withBase, type Locale } from './i18n';
import { PROJECT_META } from './icons';

export const svgPath = (name: string, style: string) => withBase(`svg/${style}/${name}.svg`);

export interface PageInfo {
  category?: { id: string; label: string };
  icon?: string;
  article?: boolean;
}

export function structuredData(url: URL, locale: Locale, title: string, description: string,
  section: 'home' | 'docs' | 'icons', info: PageInfo) {
  const absolute = (path: string) => new URL(path, url).href;
  const local = (path: string) => absolute(localePath(locale, path));
  const root = absolute(withBase(''));
  const siteId = root + '#website';
  const license = PROJECT_META.repoUrl + '/blob/main/LICENSE';
  const creator = { '@type': 'Organization', name: 'Pixel Me Icon contributors', url: PROJECT_META.repoUrl };
  const ui = getUi(locale);
  const inLanguage = LOCALE_META[locale].htmlLang;
  const graph: object[] = [];
  const page = {
    '@type': section !== 'home' && !info.icon && !info.article ? 'CollectionPage' : 'WebPage',
    '@id': url.href + '#page', url: url.href, name: title, description, inLanguage,
    isPartOf: { '@id': siteId },
  };
  if (section === 'home') {
    graph.push({ '@type': 'WebSite', '@id': siteId, name: PROJECT_META.displayName, url: root });
    Object.assign(page, { mainEntity: {
      '@type': 'SoftwareSourceCode', name: PROJECT_META.displayName, codeRepository: PROJECT_META.repoUrl,
      version: PROJECT_META.version, license, creator, description,
    } });
  } else {
    const trail = [{ name: PROJECT_META.displayName, item: local('') },
      { name: ui.nav[section], item: local(section) }];
    if (info.category) trail.push({ name: info.category.label, item: local('categories/' + info.category.id) });
    if (info.article || info.icon) trail.push({ name: title, item: url.href });
    Object.assign(page, { breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((entry, i) => ({ '@type': 'ListItem', position: i + 1, ...entry })),
    } });
  }
  if (info.article) Object.assign(page, { mainEntity: {
    '@type': 'TechArticle', headline: title, description, inLanguage, url: url.href, author: creator,
  } });
  if (info.icon) {
    const images = ['Pixel', 'Smooth'].map(style => ({
      '@type': 'ImageObject', name: title + ' · ' + style, description,
      contentUrl: absolute(svgPath(info.icon!, style.toLowerCase())), encodingFormat: 'image/svg+xml',
      width: { '@type': 'QuantitativeValue', value: 16, unitText: 'px' },
      height: { '@type': 'QuantitativeValue', value: 16, unitText: 'px' },
      license, creator, creditText: creator.name,
    }));
    Object.assign(page, { image: images });
  }
  return { '@context': 'https://schema.org', '@graph': [...graph, page] };
}
