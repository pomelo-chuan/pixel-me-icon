export type Locale = 'en' | 'zh-CN' | 'zh-TW' | 'ja';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALES: readonly Locale[] = ['en', 'zh-CN', 'zh-TW', 'ja'];
export const NON_DEFAULT_LOCALES: readonly Exclude<Locale, 'en'>[] = ['zh-CN', 'zh-TW', 'ja'];

export interface LocaleInfo {
  code: Locale;
  htmlLang: string;
  label: string;
  shortLabel: string;
  docsDir: string;
}

export const LOCALE_META: Record<Locale, LocaleInfo> = {
  en: {
    code: 'en',
    htmlLang: 'en',
    label: 'English',
    shortLabel: 'EN',
    docsDir: 'docs',
  },
  'zh-CN': {
    code: 'zh-CN',
    htmlLang: 'zh-Hans-CN',
    label: '简体中文',
    shortLabel: '简中',
    docsDir: 'docs/zh-CN',
  },
  'zh-TW': {
    code: 'zh-TW',
    htmlLang: 'zh-Hant-TW',
    label: '繁體中文',
    shortLabel: '繁中',
    docsDir: 'docs/zh-TW',
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja',
    label: '日本語',
    shortLabel: '日本語',
    docsDir: 'docs/ja',
  },
};

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'zh-CN' || value === 'zh-TW' || value === 'ja';
}

export function withBase(path: string, base = import.meta.env.BASE_URL): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return cleanPath ? `${normalizedBase}${cleanPath}` : normalizedBase;
}

export function localePath(locale: Locale, subPath = '', base = import.meta.env.BASE_URL): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `${locale}/`;
  const path = prefix + subPath.replace(/^\/+/, '');
  const isFile = /\.[^/]+$/.test(path);
  return withBase(path && !isFile && !path.endsWith('/') ? `${path}/` : path, base);
}

export function stripLocaleFromPathname(pathname: string, base = import.meta.env.BASE_URL): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  let rel = pathname;
  if (normalizedBase !== '/' && rel.startsWith(normalizedBase)) {
    rel = rel.slice(normalizedBase.length);
  } else if (rel.startsWith('/')) {
    rel = rel.slice(1);
  }
  rel = rel.replace(/\/+$/, '');
  for (const loc of NON_DEFAULT_LOCALES) {
    if (rel === loc) return '';
    if (rel.startsWith(`${loc}/`)) return rel.slice(loc.length + 1);
  }
  return rel;
}

export function switchLocalePath(
  currentPathname: string,
  targetLocale: Locale,
  base = import.meta.env.BASE_URL,
): string {
  const stripped = stripLocaleFromPathname(currentPathname, base);
  return localePath(targetLocale, stripped, base);
}

const GROUP_TRANSLATIONS: Record<Exclude<Locale, 'en'>, Record<string, string>> = {
  'zh-CN': {
    ai: 'AI',
    appearance: '外观',
    communication: '通信',
    data: '数据',
    development: '开发',
    editing: '编辑',
    files: '文件',
    finance: '金融',
    game: '游戏',
    holiday: '节日',
    marks: '标记',
    media: '媒体',
    lifestyle: '生活',
    nature: '自然',
    navigation: '导航',
    notes: '笔记',
    status: '状态',
    system: '系统',
    time: '时间',
    travel: '出行与交通',
    view: '视图',
  },
  'zh-TW': {
    ai: 'AI',
    appearance: '外觀',
    communication: '通訊',
    data: '數據',
    development: '開發',
    editing: '編輯',
    files: '檔案',
    finance: '金融',
    game: '遊戲',
    holiday: '節日',
    marks: '標記',
    media: '媒體',
    lifestyle: '生活',
    nature: '自然',
    navigation: '導覽',
    notes: '筆記',
    status: '狀態',
    system: '系統',
    time: '時間',
    travel: '旅遊與交通',
    view: '檢視',
  },
  ja: {
    ai: 'AI',
    appearance: '外観',
    communication: '通信',
    data: 'データ',
    development: '開発',
    editing: '編集',
    files: 'ファイル',
    finance: '金融',
    game: 'ゲーム',
    holiday: 'ホリデー',
    marks: 'マーク',
    media: 'メディア',
    lifestyle: 'ライフスタイル',
    nature: '自然',
    navigation: 'ナビゲーション',
    notes: 'ノート',
    status: 'ステータス',
    system: 'システム',
    time: '時間',
    travel: '旅行・交通',
    view: '表示',
  },
};

export function formatGroupLabel(group: string, locale: Locale = 'en'): string {
  if (locale !== 'en') {
    const localized = GROUP_TRANSLATIONS[locale][group];
    if (localized) return localized;
  }
  if (group === 'ai') return 'AI';
  return group
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

export interface UiText {
  siteTitle: string;
  siteDescription: string;
  nav: {
    docs: string;
    icons: string;
    llms: string;
    npmLabel: string;
    githubLabel: string;
    themeLabel: string;
    langLabel: string;
  };
  footer: {
    summary: string;
    docs: string;
    explorer: string;
  };
  toast: {
    copied: string;
    copyFailed: string;
    copiedCode: string;
    copiedMd: string;
    loadMdFailed: string;
    copyBtn: string;
    copiedBtn: string;
  };
  home: {
    badge: string;
    h1Line1: string;
    h1Line2Prefix: string;
    h1Line2Accent: string;
    h1Line2Suffix: string;
    leadHtml: string;
    browseIcons: string;
    readDocs: string;
    canvasLabel: string;
    quickTitle: string;
    quickSubtitle: string;
    allGuides: string;
    readFullGuide: (label: string) => string;
    stylesTitle: string;
    stylesSubtitle: string;
    openExplorer: string;
    llmBadge: string;
    llmTitlePrefix: string;
    llmTitleSuffix: string;
    llmDescHtml: string;
    llmCards: {
      llmsDesc: string;
      fullDesc: (guides: number) => string;
      mdDesc: string;
      jsonDesc: string;
    };
  };
  docs: {
    guideTitle: string;
    overviewTitle: string;
    overviewNav: string;
    overviewDesc: string;
    sidebarGettingStarted: string;
    sidebarPlatforms: string;
    sidebarReference: string;
    sidebarLlm: string;
    iconExplorer: string;
    jumpToGuide: string;
    rawMd: string;
    copyMd: string;
    previous: string;
    next: string;
    onThisPage: string;
    sectionLabel: Record<'Integrations' | 'Reference', string>;
    overview: {
      introHtml: string;
      hPlatforms: string;
      platformsLeadPrefix: string;
      platformsLeadMid: string;
      platformsLeadSuffix: string;
      thPlatform: string;
      thGuide: string;
      rowWebRuntime: string;
      rowWebCss: string;
      rowIos: string;
      rowAndroid: string;
      hStyles: string;
      pixelDescHtml: string;
      smoothDescHtml: string;
      hBuild: string;
      buildLeadHtml: string;
      hLlms: string;
      llmsLead: string;
      llmsBullet1: string;
      llmsBullet2: string;
      llmsBullet3Prefix: string;
      llmsBullet3Mid: string;
      llmsBullet3Or: string;
      llmsBullet3Suffix: string;
      llmsBullet4: string;
    };
  };
  icons: {
    title: (icons: number) => string;
    description: (icons: number) => string;
    subtitle: (icons: number, categories: number) => string;
    searchPlaceholder: string;
    compare: string;
    all: string;
    emptyText: string;
    resetFilters: string;
    closeInspector: string;
    snippets: string;
    details: string;
    detailTitle: (name: string) => string;
    detailDescription: (name: string, context: string) => string;
    context: (context: string) => string;
    categoryTitle: (group: string) => string;
    categoryDescription: (group: string, count: number, context: string) => string;
    copyTextLink: string;
    copySvg: string;
    downloadSvg: string;
    catalogNameLabel: string;
    copyLabel: string;
  };
}

export const UI_TEXT: Record<Locale, UiText> = {
  en: {
    siteTitle: 'Free Open-Source 16×16 Pixel Icons',
    siteDescription:
      'Explore free 16×16 pixel art icons in Pixel and Smooth styles. Use SVG, Iconify, Tailwind CSS, SwiftUI or Android VectorDrawable under the MIT license.',
    nav: {
      docs: 'Docs',
      icons: 'Icons',
      llms: 'llms.txt',
      npmLabel: 'npm package',
      githubLabel: 'GitHub repository',
      themeLabel: 'Toggle color theme',
      langLabel: 'Switch language',
    },
    footer: {
      summary: 'Pixel & Smooth · MIT License',
      docs: 'Docs',
      explorer: 'Icon Explorer',
    },
    toast: {
      copied: 'Copied to clipboard',
      copyFailed: 'Copy unavailable',
      copiedCode: 'Copied code',
      copiedMd: 'Copied raw Markdown',
      loadMdFailed: 'Failed to load Markdown',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
    },
    home: {
      badge: 'Pixel & Smooth',
      h1Line1: 'Monochrome 16×16 icons,',
      h1Line2Prefix: 'built for ',
      h1Line2Accent: 'every screen',
      h1Line2Suffix: '.',
      leadHtml:
        'One consistent icon catalog compiled into <strong>Iconify</strong>, <strong>Tailwind CSS</strong>, <strong>SwiftUI / UIKit</strong> and <strong>Android VectorDrawable</strong> — with integer-grid <em>Pixel</em> drawings and rounded <em>Smooth</em> companions.',
      browseIcons: 'Browse Icons',
      readDocs: 'Read Documentation',
      canvasLabel: '16×16 canvas · 14×14 safe area',
      quickTitle: 'One name across every platform',
      quickSubtitle:
        'Pick a kebab-case name from the catalog and drop it directly into Web, iOS, or Android.',
      allGuides: 'All platform guides',
      readFullGuide: (label) => `Read the full ${label} guide`,
      stylesTitle: 'Two styles, one shared geometry',
      stylesSubtitle:
        'Click any icon below to copy its name, or open the interactive explorer for multi-platform snippets.',
      openExplorer: 'Open Icon Explorer',
      llmBadge: 'AI & Agent Ready',
      llmTitlePrefix: 'Built-in ',
      llmTitleSuffix: ' for Agent',
      llmDescHtml:
        'Generated automatically from <code>src/icons/*.json</code> and the repository Markdown docs at build time. Give your coding agent <code>/llms-full.txt</code> so it uses exact, verified icon names across every platform.',
      llmCards: {
        llmsDesc:
          'Compact llmstxt.org index with naming conventions, style rules, and all icons grouped by category.',
        fullDesc: (guides) =>
          `All ${guides} guides and a cross-platform icon lookup table in one file.`,
        mdDesc:
          'Clean raw Markdown mirrors of every guide with zero HTML boilerplate for low-token retrieval.',
        jsonDesc:
          'Compiled IconifyJSON collections ready for direct inspection or static browser demos.',
      },
    },
    docs: {
      overviewTitle: 'Documentation Overview',
      overviewNav: 'Overview',
      guideTitle: 'Pixel Icon Setup Guide for Web, iOS and Android',
      overviewDesc: 'Learn how to use pixel icons as SVGs or install them with Iconify, Tailwind CSS, SwiftUI, UIKit and Android VectorDrawable.',
      sidebarGettingStarted: 'Getting Started',
      sidebarPlatforms: 'Platform Guides',
      sidebarReference: 'Reference',
      sidebarLlm: 'For AI & LLMs',
      iconExplorer: 'Icon Explorer',
      jumpToGuide: 'Jump to guide',
      rawMd: 'Raw .md',
      copyMd: 'Copy MD',
      previous: 'Previous',
      next: 'Next',
      onThisPage: 'On this page',
      sectionLabel: {
        Integrations: 'Integrations',
        Reference: 'Reference',
      },
      overview: {
        introHtml:
          '<strong>Pixel Me Icon</strong> provides a single monochrome icon set compiled for Web, iOS, and Android. Every icon uses a 16×16 canvas with a 14×14 safe area (a one-unit margin on all four sides) and inherits its foreground color from the host interface.',
        hPlatforms: 'Platform matrix',
        platformsLeadPrefix: 'Pick a kebab-case name from the ',
        platformsLeadMid: ' (derived from ',
        platformsLeadSuffix: ') and apply the platform convention below:',
        thPlatform: 'Platform',
        thGuide: 'Guide',
        rowWebRuntime: 'Web (Runtime)',
        rowWebCss: 'Web (CSS masks)',
        rowIos: 'iOS / Apple',
        rowAndroid: 'Android',
        hStyles: 'Pixel vs Smooth',
        pixelDescHtml:
          '<strong>Pixel</strong> sits on a strict integer grid. Sizes of <code>16</code>, <code>32</code>, or <code>48</code> pixels keep every step razor sharp.',
        smoothDescHtml:
          '<strong>Smooth</strong> uses rounded strokes and filled details while preserving shared geometry (such as the 14×14 ring shared by <code>clock</code> and <code>globe</code>). It renders cleanly at intermediate sizes like <code>20</code> or <code>24</code> pixels.',
        hBuild: 'Build from source',
        buildLeadHtml:
          'Use Node.js 20 or later. Core build tools are development dependencies only and run offline after <code>npm ci</code>.',
        hLlms: 'AI & LLM endpoints',
        llmsLead:
          'This documentation site publishes plain-text endpoints built directly from the repository sources so AI coding tools never guess icon names:',
        llmsBullet1: 'Concise llmstxt.org index, naming rules, and full grouped icon list.',
        llmsBullet2: 'All guides and a cross-platform icon lookup table in one file.',
        llmsBullet3Prefix: 'Raw Markdown for any guide (for example ',
        llmsBullet3Mid: '',
        llmsBullet3Or: ' or ',
        llmsBullet3Suffix: ').',
        llmsBullet4: 'Machine-readable Iconify JSON collections.',
      },
    },
    icons: {
      title: (icons) => `Browse ${icons} Pixel Art SVG Icons`,
      description: (icons) =>
        `Search ${icons} pixel icons, compare Pixel and Smooth at 16×16, and copy SVG markup or code for Web, iOS and Android.`,
      subtitle: (icons, categories) =>
        `Search all ${icons} icons across ${categories} categories. Click any tile to inspect geometry and copy Iconify, Tailwind, SwiftUI, Android, or SVG code.`,
      searchPlaceholder: 'Search by name or category (press /)',
      compare: 'Compare',
      all: 'All',
      emptyText: 'No icons match your filter.',
      resetFilters: 'Reset filters',
      closeInspector: 'Close inspector',
      snippets: 'Snippets',
      details: 'View details',
      detailTitle: name => `${name} pixel icon · 16×16 SVG`,
      detailDescription: (name, context) => `Free 16×16 ${name} pixel icon for ${context}. Download Pixel and Smooth SVGs under the MIT license or copy code for Web, iOS and Android.`,
      context: context => `For ${context}.`,
      categoryTitle: group => `${group} pixel icons`,
      categoryDescription: (group, count, context) => `Explore ${count} free 16×16 ${group} icons for ${context}. Download Pixel and Smooth SVGs under the MIT license.`,
      copyTextLink: 'Copy .md link for AI',
      copySvg: 'Copy SVG',
      downloadSvg: 'Download .svg',
      catalogNameLabel: 'Icon name',
      copyLabel: 'Copy',
    },
  },
  'zh-CN': {
    siteTitle: '免费开源的 16×16 像素图标库',
    siteDescription:
      'Pixel Me Icon 提供 16×16 单色像素图标，每个图标都有像素风和圆润风两种样式。支持 SVG、Iconify、Tailwind CSS、SwiftUI 和 Android，采用 MIT 许可证。',
    nav: {
      docs: '文档',
      icons: '图标库',
      llms: 'llms.txt',
      npmLabel: 'npm 包',
      githubLabel: 'GitHub 仓库',
      themeLabel: '切换深浅主题',
      langLabel: '切换语言',
    },
    footer: {
      summary: 'Pixel 与 Smooth 双风格 · MIT 授权',
      docs: '文档',
      explorer: '图标浏览器',
    },
    toast: {
      copied: '已复制到剪贴板',
      copyFailed: '无法复制',
      copiedCode: '已复制代码',
      copiedMd: '已复制 Markdown 原文',
      loadMdFailed: '加载 Markdown 失败',
      copyBtn: '复制',
      copiedBtn: '已复制',
    },
    home: {
      badge: 'Pixel & Smooth',
      h1Line1: '16×16 单色像素图标，',
      h1Line2Prefix: '为',
      h1Line2Accent: '每一块屏幕',
      h1Line2Suffix: '而生。',
      leadHtml:
        '同一套图标源码可编译为 <strong>Iconify</strong>、<strong>Tailwind CSS</strong>、<strong>SwiftUI / UIKit</strong> 与 <strong>Android VectorDrawable</strong> 资源。每个图标都有基于整数网格的 <em>Pixel</em> 和采用圆角线条的 <em>Smooth</em> 两种风格。',
      browseIcons: '浏览图标',
      readDocs: '阅读文档',
      canvasLabel: '16×16 画布 · 14×14 安全区域',
      quickTitle: '跨平台共用同一个名称',
      quickSubtitle: '从图标库挑选 kebab-case 名称，直接应用至 Web、iOS 与 Android。',
      allGuides: '查看全部平台指南',
      readFullGuide: (label) => `阅读完整 ${label} 指南`,
      stylesTitle: '两种风格，同一套几何规范',
      stylesSubtitle: '点击下方任意图标即可复制名称，或前往图标浏览器复制各平台代码。',
      openExplorer: '打开图标浏览器',
      llmBadge: 'AI 开发工具',
      llmTitlePrefix: '内置 ',
      llmTitleSuffix: ' 供智能体读取',
      llmDescHtml:
        '构建时根据 <code>src/icons/*.json</code> 与项目 Markdown 文档自动生成。将 <code>/zh-CN/llms-full.txt</code> 提供给编程助手，方便它查找各平台的图标名称和用法。',
      llmCards: {
        llmsDesc: '包含命名规则、风格说明和按分类整理的图标清单。',
        fullDesc: (guides) =>
          `一个纯文本文件，包含全部 ${guides} 篇指南与图标的跨平台对照表。`,
        mdDesc: '直接读取每篇指南的 Markdown 原文。',
        jsonDesc: '可直接导入 Web 项目的 Iconify JSON 图标集。',
      },
    },
    docs: {
      overviewTitle: '文档总览',
      overviewNav: '总览',
      guideTitle: '像素图标使用指南：Web、iOS 和 Android',
      overviewDesc: '学习如何在项目中使用 SVG 像素图标，查看 Iconify、Tailwind CSS、SwiftUI、UIKit 和 Android VectorDrawable 的安装步骤与代码示例。',
      sidebarGettingStarted: '快速开始',
      sidebarPlatforms: '平台集成指南',
      sidebarReference: '参考资料',
      sidebarLlm: 'AI 与 LLM 接口',
      iconExplorer: '图标浏览器',
      jumpToGuide: '切换章节',
      rawMd: '原始 .md',
      copyMd: '复制 MD',
      previous: '上一篇',
      next: '下一篇',
      onThisPage: '本页目录',
      sectionLabel: {
        Integrations: '平台集成',
        Reference: '参考资料',
      },
      overview: {
        introHtml:
          '<strong>Pixel Me Icon</strong> 提供一套专为 Web、iOS 与 Android 编译的单色图标集。每个图标均采用 16×16 画布与 14×14 安全区域（四边各保留 1 单位边距），可按界面主题设置颜色。',
        hPlatforms: '跨平台对照表',
        platformsLeadPrefix: '从',
        platformsLeadMid: '选择图标名（名称来自 ',
        platformsLeadSuffix: '），按下表转换为对应平台的写法。',
        thPlatform: '平台',
        thGuide: '集成指南',
        rowWebRuntime: 'Web（运行时）',
        rowWebCss: 'Web（CSS Mask）',
        rowIos: 'iOS / Apple',
        rowAndroid: 'Android',
        hStyles: 'Pixel 与 Smooth 风格',
        pixelDescHtml:
          '<strong>Pixel</strong> 严格对齐整数像素网格，在 <code>16</code>、<code>32</code> 或 <code>48</code> 像素下可保持锐利边缘。',
        smoothDescHtml:
          '<strong>Smooth</strong> 使用圆角描边与实心细节并保留共用几何（例如 <code>clock</code> 与 <code>globe</code> 共用同一组 14×14 外环），在 <code>20</code> 或 <code>24</code> 像素等中间尺寸下表现尤佳。',
        hBuild: '从源码构建',
        buildLeadHtml:
          '需要 Node.js 20 或以上版本。运行一次 <code>npm ci</code> 安装开发依赖后，即可离线构建图标库。',
        hLlms: 'AI 与 LLM 接口',
        llmsLead:
          '编程助手可以通过以下链接获取图标名称、代码示例和平台接入指南。',
        llmsBullet1: '符合 llmstxt.org 规范的精简索引、命名规则与完整分类图标清单。',
        llmsBullet2: '包含全部简体中文指南和图标的跨平台对照表。',
        llmsBullet3Prefix: '各篇指南的 Markdown 原文（例如 ',
        llmsBullet3Mid: '',
        llmsBullet3Or: ' 或 ',
        llmsBullet3Suffix: '）。',
        llmsBullet4: '可供程序直接读取的 Iconify JSON 图标集。',
      },
    },
    icons: {
      title: (icons) => `${icons} 个像素图标在线预览与 SVG 复制`,
      description: (icons) =>
        `搜索 ${icons} 个像素图标，在 16×16 网格上对比 Pixel 和 Smooth 两种风格，复制 SVG 或 Web、iOS 和 Android 代码。`,
      subtitle: (icons, categories) =>
        `搜索全部 ${icons} 个图标（共 ${categories} 种分类）。点击任一图标查看 16×16 网格并复制 Iconify、Tailwind、SwiftUI、Android 或 SVG 代码。`,
      searchPlaceholder: '按名称或分类搜索（按 / 键定位）',
      compare: '对比',
      all: '全部',
      emptyText: '找不到符合条件的图标。',
      resetFilters: '重置筛选条件',
      closeInspector: '关闭详情面板',
      snippets: '代码片段',
      details: '查看详情',
      detailTitle: name => `${name} 像素图标 · 16×16 SVG`,
      detailDescription: (name, context) => `免费下载${name}像素图标，适用于${context}。提供 Pixel 和 Smooth 两种 16×16 SVG，采用 MIT 许可，可复制 Web、iOS 和 Android 代码。`,
      context: context => `适用场景 · ${context}`,
      categoryTitle: group => `${group}像素图标`,
      categoryDescription: (group, count, context) => `浏览 ${count} 个${group}像素图标，适用于${context}。免费下载 Pixel 和 Smooth 两种风格的 16×16 SVG，采用 MIT 许可。`,
      copyTextLink: '复制供 AI 使用的 .md 链接',
      copySvg: '复制 SVG',
      downloadSvg: '下载 .svg',
      catalogNameLabel: '图标名称',
      copyLabel: '复制',
    },
  },
  'zh-TW': {
    siteTitle: '免費開源的 16×16 像素圖示庫',
    siteDescription:
      'Pixel Me Icon 提供 16×16 單色像素圖示，每個圖示都有像素與圓潤兩種風格。支援 SVG、Iconify、Tailwind CSS、SwiftUI 和 Android，採用 MIT 授權。',
    nav: {
      docs: '文件',
      icons: '圖示庫',
      llms: 'llms.txt',
      npmLabel: 'npm 套件',
      githubLabel: 'GitHub 儲存庫',
      themeLabel: '切換深淺主題',
      langLabel: '切換語言',
    },
    footer: {
      summary: 'Pixel 與 Smooth 雙風格 · MIT 授權',
      docs: '文件',
      explorer: '圖示瀏覽器',
    },
    toast: {
      copied: '已複製到剪貼簿',
      copyFailed: '無法複製',
      copiedCode: '已複製程式碼',
      copiedMd: '已複製原始 Markdown',
      loadMdFailed: '載入 Markdown 失敗',
      copyBtn: '複製',
      copiedBtn: '已複製',
    },
    home: {
      badge: 'Pixel & Smooth',
      h1Line1: '16×16 單色像素圖示，',
      h1Line2Prefix: '為',
      h1Line2Accent: '每一塊螢幕',
      h1Line2Suffix: '而生。',
      leadHtml:
        '同一套一致的圖示原始碼，直接編譯為 <strong>Iconify</strong>、<strong>Tailwind CSS</strong>、<strong>SwiftUI / UIKit</strong> 與 <strong>Android VectorDrawable</strong>——同時提供整數格線的 <em>Pixel</em> 與圓角線條的 <em>Smooth</em> 兩種風格。',
      browseIcons: '瀏覽圖示',
      readDocs: '閱讀文件',
      canvasLabel: '16×16 畫布 · 14×14 安全區域',
      quickTitle: '跨平台共用同一個名稱',
      quickSubtitle: '從圖示庫挑選 kebab-case 名稱，直接套用至 Web、iOS 與 Android。',
      allGuides: '查看全部平台指南',
      readFullGuide: (label) => `閱讀完整 ${label} 指南`,
      stylesTitle: '兩種風格，同一套幾何規範',
      stylesSubtitle: '點擊下方任意圖示即可複製名稱，或前往互動式圖示瀏覽器複製各平台程式碼。',
      openExplorer: '開啟圖示瀏覽器',
      llmBadge: '為 AI 與 Agent 最佳化',
      llmTitlePrefix: '內建 ',
      llmTitleSuffix: ' 供智能體讀取',
      llmDescHtml:
        '在建置期直接從 <code>src/icons/*.json</code> 與專案 Markdown 文件自動生成。將 <code>/zh-TW/llms-full.txt</code> 提供給 AI 代理，即可確保跨平台產出準確且真實存在的圖示名稱。',
      llmCards: {
        llmsDesc: '精簡的 llmstxt.org 索引，包含命名規則、雙風格原則與依分類整理的圖示清單。',
        fullDesc: (guides) =>
          `單一純文字檔整合全部 ${guides} 篇指南與圖示的跨平台對照表。`,
        mdDesc: '每篇指南的純淨原始 Markdown 端點，不含 HTML 雜訊，節省 Token 消耗。',
        jsonDesc: '已編譯的 IconifyJSON 圖示集，方便直接檢視或用於靜態瀏覽器展示。',
      },
    },
    docs: {
      overviewTitle: '文件總覽',
      overviewNav: '總覽',
      guideTitle: '像素圖示使用指南：Web、iOS 和 Android',
      overviewDesc: '瞭解如何在專案中使用 SVG 像素圖示，查看 Iconify、Tailwind CSS、SwiftUI、UIKit 和 Android VectorDrawable 的安裝步驟與程式碼範例。',
      sidebarGettingStarted: '快速開始',
      sidebarPlatforms: '平台整合指南',
      sidebarReference: '參考資料',
      sidebarLlm: 'AI 與 LLM 端點',
      iconExplorer: '圖示瀏覽器',
      jumpToGuide: '切換章節',
      rawMd: '原始 .md',
      copyMd: '複製 MD',
      previous: '上一篇',
      next: '下一篇',
      onThisPage: '本頁目錄',
      sectionLabel: {
        Integrations: '平台整合',
        Reference: '參考資料',
      },
      overview: {
        introHtml:
          '<strong>Pixel Me Icon</strong> 提供一套專為 Web、iOS 與 Android 編譯的單色圖示集。每個圖示均採用 16×16 畫布與 14×14 安全區域（四邊各保留 1 單位邊距），並自動繼承宿主的介面文字顏色。',
        hPlatforms: '跨平台對照表',
        platformsLeadPrefix: '從',
        platformsLeadMid: '挑選 kebab-case 圖示名稱（唯一來源為 ',
        platformsLeadSuffix: '），再依下方規則套用至目標平台：',
        thPlatform: '平台',
        thGuide: '整合指南',
        rowWebRuntime: 'Web（執行階段）',
        rowWebCss: 'Web（CSS Mask）',
        rowIos: 'iOS / Apple',
        rowAndroid: 'Android',
        hStyles: 'Pixel 與 Smooth 風格',
        pixelDescHtml:
          '<strong>Pixel</strong> 嚴格對齊整數像素格線，在 <code>16</code>、<code>32</code> 或 <code>48</code> 像素下可保持銳利邊緣。',
        smoothDescHtml:
          '<strong>Smooth</strong> 使用圓角描邊與實心細節並保留共用幾何（例如 <code>clock</code> 與 <code>globe</code> 共用同一組 14×14 外環），在 <code>20</code> 或 <code>24</code> 像素等中間尺寸下表現尤佳。',
        hBuild: '從原始碼建置',
        buildLeadHtml:
          '需要 Node.js 20 或以上版本。核心建置工具僅為開發依賴，執行一次 <code>npm ci</code> 後即可完全離線建置。',
        hLlms: 'AI 與 LLM 端點',
        llmsLead:
          '本文件站直接由專案原始碼建置純文字端點，讓 AI 寫程式時不會臆測不存在的圖示名稱：',
        llmsBullet1: '符合 llmstxt.org 規範的精簡索引、命名規則與完整分類圖示清單。',
        llmsBullet2: '單一檔案彙整全部繁體中文指南與圖示的跨平台對照表。',
        llmsBullet3Prefix: '各篇指南的純淨原始 Markdown（例如 ',
        llmsBullet3Mid: '',
        llmsBullet3Or: ' 或 ',
        llmsBullet3Suffix: '）。',
        llmsBullet4: '可供程式直接讀取的 Iconify JSON 圖示集。',
      },
    },
    icons: {
      title: (icons) => `${icons} 個像素圖示線上預覽與 SVG 複製`,
      description: (icons) =>
        `搜尋 ${icons} 個像素圖示，在 16×16 格線上比較 Pixel 與 Smooth 兩種風格，複製 SVG 或 Web、iOS 和 Android 程式碼。`,
      subtitle: (icons, categories) =>
        `搜尋全部 ${icons} 個圖示（共 ${categories} 種分類）。點擊任一圖示檢視 16×16 格線並複製 Iconify、Tailwind、SwiftUI、Android 或 SVG 程式碼。`,
      searchPlaceholder: '依名稱或分類搜尋（按 / 聚焦）',
      compare: '對比',
      all: '全部',
      emptyText: '找不到符合條件的圖示。',
      resetFilters: '重設篩選條件',
      closeInspector: '關閉檢視面板',
      snippets: '程式碼片段',
      details: '查看詳情',
      detailTitle: name => `${name} 像素圖示 · 16×16 SVG`,
      detailDescription: (name, context) => `免費下載 ${name} 像素圖示，適用於${context}。提供 Pixel 和 Smooth 兩種 16×16 SVG，採用 MIT 授權，可複製 Web、iOS 和 Android 程式碼。`,
      context: context => `適用情境 · ${context}`,
      categoryTitle: group => `${group}像素圖示`,
      categoryDescription: (group, count, context) => `瀏覽 ${count} 個${group}像素圖示，適用於${context}。免費下載 Pixel 和 Smooth 兩種風格的 16×16 SVG，採用 MIT 授權。`,
      copyTextLink: '複製供 AI 使用的 .md 連結',
      copySvg: '複製 SVG',
      downloadSvg: '下載 .svg',
      catalogNameLabel: '圖示名稱',
      copyLabel: '複製',
    },
  },
  ja: {
    siteTitle: '無料で使える16×16のピクセルアイコン集',
    siteDescription:
      'MIT ライセンスで使える16×16のモノクロピクセルアイコン集。Pixel と Smooth の2種類から選べます。SVG、Iconify、Tailwind CSS、SwiftUI、Android に対応。',
    nav: {
      docs: 'ドキュメント',
      icons: 'アイコン一覧',
      llms: 'llms.txt',
      npmLabel: 'npm パッケージ',
      githubLabel: 'GitHub リポジトリ',
      themeLabel: 'カラーテーマを切り替え',
      langLabel: '言語を切り替え',
    },
    footer: {
      summary: 'Pixel / Smooth · MIT ライセンス',
      docs: 'ドキュメント',
      explorer: 'アイコン一覧',
    },
    toast: {
      copied: 'クリップボードにコピーしました',
      copyFailed: 'コピーできませんでした',
      copiedCode: 'コードをコピーしました',
      copiedMd: 'Markdown 原文をコピーしました',
      loadMdFailed: 'Markdown の読み込みに失敗しました',
      copyBtn: 'コピー',
      copiedBtn: '完了',
    },
    home: {
      badge: 'Pixel & Smooth',
      h1Line1: '16×16 モノクロアイコンを、',
      h1Line2Prefix: '',
      h1Line2Accent: 'あらゆる画面',
      h1Line2Suffix: 'へ。',
      leadHtml:
        '単一のソースから <strong>Iconify</strong>・<strong>Tailwind CSS</strong>・<strong>SwiftUI / UIKit</strong>・<strong>Android VectorDrawable</strong> 向けにビルド。整数グリッドの <em>Pixel</em> と丸みある <em>Smooth</em> の 2 スタイルを同梱しています。',
      browseIcons: 'アイコンを見る',
      readDocs: 'ドキュメントを読む',
      canvasLabel: '16×16 キャンバス · 14×14 セーフエリア',
      quickTitle: 'すべてのプラットフォームで共通の名前',
      quickSubtitle: 'kebab-case のアイコン名を 1 つ選べば、Web・iOS・Android にそのまま使えます。',
      allGuides: 'すべてのプラットフォームガイド',
      readFullGuide: (label) => `${label} ガイドの全文を読む`,
      stylesTitle: '2 つのスタイル、共通のジオメトリ',
      stylesSubtitle:
        'アイコンをクリックすると名前をコピーできます。全プラットフォーム向けスニペットはアイコン一覧から確認できます。',
      openExplorer: 'アイコン一覧を開く',
      llmBadge: 'AI・エージェント対応',
      llmTitlePrefix: 'コーディング支援向け ',
      llmTitleSuffix: ' を標準生成',
      llmDescHtml:
        'ビルド時に <code>src/icons/*.json</code> と Markdown ドキュメントから自動生成されます。コーディングエージェントに <code>/ja/llms-full.txt</code> を渡せば、存在しないアイコン名を推測せず正確にコードを生成できます。',
      llmCards: {
        llmsDesc: '命名規則・スタイル方針・カテゴリ別アイコン一覧を備えた llmstxt.org インデックス。',
        fullDesc: (guides) =>
          `全 ${guides} 本のガイドとアイコンのクロスプラットフォーム対応表を 1 ファイルに統合。`,
        mdDesc: 'HTML タグを含まない純粋な Markdown 原文エンドポイント。少ないトークンで取得できます。',
        jsonDesc: 'ビルド済みの IconifyJSON コレクション。検証や静的デモからそのまま参照できます。',
      },
    },
    docs: {
      overviewTitle: 'ドキュメント概要',
      overviewNav: '概要',
      guideTitle: 'ピクセルアイコンの導入ガイド｜Web・iOS・Android',
      overviewDesc: 'SVG ピクセルアイコンの使い方と、Iconify、Tailwind CSS、SwiftUI、UIKit、Android VectorDrawable の導入手順をコード例付きで紹介します。',
      sidebarGettingStarted: 'はじめに',
      sidebarPlatforms: 'プラットフォームガイド',
      sidebarReference: 'リファレンス',
      sidebarLlm: 'AI / LLM 向け',
      iconExplorer: 'アイコン一覧',
      jumpToGuide: 'ガイドを切り替え',
      rawMd: '原文 .md',
      copyMd: 'MD をコピー',
      previous: '前へ',
      next: '次へ',
      onThisPage: '目次',
      sectionLabel: {
        Integrations: 'プラットフォーム連携',
        Reference: 'リファレンス',
      },
      overview: {
        introHtml:
          '<strong>Pixel Me Icon</strong> は、Web・iOS・Android 向けにコンパイルされたモノクロアイコンセットです。すべてのアイコンは 16×16 キャンバスと 14×14 セーフエリア（四辺に 1 単位の余白）で構成され、呼び出し元の UI カラーを継承します。',
        hPlatforms: 'プラットフォーム対応表',
        platformsLeadPrefix: '',
        platformsLeadMid: 'から kebab-case のアイコン名を選び（単一ソース: ',
        platformsLeadSuffix: '）、以下の命名規則に従って利用してください：',
        thPlatform: 'プラットフォーム',
        thGuide: 'ガイド',
        rowWebRuntime: 'Web（ランタイム）',
        rowWebCss: 'Web（CSS マスク）',
        rowIos: 'iOS / Apple',
        rowAndroid: 'Android',
        hStyles: 'Pixel と Smooth の使い分け',
        pixelDescHtml:
          '<strong>Pixel</strong> は整数グリッドに厳密に配置されており、<code>16</code>・<code>32</code>・<code>48</code> px で最もくっきり表示されます。',
        smoothDescHtml:
          '<strong>Smooth</strong> は共通ジオメトリ（例: <code>clock</code> と <code>globe</code> の 14×14 リング）を保ちつつ丸みのあるストロークを採用しており、<code>20</code>・<code>24</code> px のような中間サイズに適しています。',
        hBuild: 'ソースからビルドする',
        buildLeadHtml:
          'Node.js 20 以降が必要です。コアのビルドツールは開発依存のみで、<code>npm ci</code> 実行後はオフラインで動作します。',
        hLlms: 'AI / LLM エンドポイント',
        llmsLead:
          'AI コーディングツールが正確なアイコン名と使い方だけを参照できるよう、リポジトリのソースから直接プレーンテキストを配信しています：',
        llmsBullet1: 'llmstxt.org 準拠のインデックス、命名規則、カテゴリ別全アイコン一覧。',
        llmsBullet2: '日本語版ガイド全文とアイコンのクロスプラットフォーム対応表を 1 ファイルに収録。',
        llmsBullet3Prefix: '各ガイドの純粋な Markdown 原文（例: ',
        llmsBullet3Mid: '',
        llmsBullet3Or: '、',
        llmsBullet3Suffix: '）。',
        llmsBullet4: '機械可読な Iconify JSON コレクション。',
      },
    },
    icons: {
      title: (icons) => `ピクセルアイコン全${icons}点のプレビューとSVGコピー`,
      description: (icons) =>
        `全${icons}点のピクセルアイコンを検索し、16×16のグリッドで Pixel と Smooth を比較できます。SVG や Web・iOS・Android 用のコードをコピーできます。`,
      subtitle: (icons, categories) =>
        `全 ${icons} アイコン（${categories} カテゴリ）を検索できます。タイルをクリックすると 16×16 グリッドの確認と Iconify・Tailwind・SwiftUI・Android・SVG のコピーが可能です。`,
      searchPlaceholder: '名前やカテゴリで検索（/ でフォーカス）',
      compare: '比較',
      all: 'すべて',
      emptyText: '条件に一致するアイコンがありません。',
      resetFilters: 'フィルタをリセット',
      closeInspector: 'インスペクターを閉じる',
      snippets: 'スニペット',
      details: '詳細を見る',
      detailTitle: name => `${name} のピクセルアイコン · 16×16 SVG`,
      detailDescription: (name, context) => `${context}に使える「${name}」のピクセルアイコン。MIT ライセンスの16×16 SVG を Pixel と Smooth の2種類で無料ダウンロード。Web・iOS・Android 用のコードも掲載。`,
      context: context => `使用例 · ${context}`,
      categoryTitle: group => `${group}のピクセルアイコン`,
      categoryDescription: (group, count, context) => `${context}に使える${group}のアイコン全${count}点。MIT ライセンスの16×16 SVG を Pixel と Smooth の2種類で無料ダウンロード。`,
      copyTextLink: 'AI 用の .md リンクをコピー',
      copySvg: 'SVG をコピー',
      downloadSvg: '.svg をダウンロード',
      catalogNameLabel: 'アイコン名',
      copyLabel: 'コピー',
    },
  },
};

export function getUi(locale: Locale): UiText {
  return UI_TEXT[locale];
}
