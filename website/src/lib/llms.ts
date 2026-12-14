import { getDocsList, getRawDocMarkdown } from './docs';
import { CATEGORIES, ICONS, PROJECT_META } from './icons';
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALES,
  localePath,
  withBase,
  type Locale,
} from './i18n';

function absUrl(site: URL | undefined, pathname: string): string {
  if (!site) return pathname;
  return new URL(pathname, site).toString();
}

export function buildLlmsTxt(
  site: URL | undefined,
  locale: Locale = DEFAULT_LOCALE,
  base = import.meta.env.BASE_URL,
): string {
  const locUrl = (p: string) => absUrl(site, localePath(locale, p, base));
  const rootUrl = (p: string) => absUrl(site, withBase(p, base));
  const docs = getDocsList(locale);

  const integrationLines = docs
    .filter((d) => d.section === 'Integrations')
    .map((d) => `- [${d.title}](${locUrl(`docs/${d.slug}.md`)}): ${d.description}`);

  const referenceLines = docs
    .filter((d) => d.section === 'Reference')
    .map((d) => `- [${d.title}](${locUrl(`docs/${d.slug}.md`)}): ${d.description}`);

  const groupedIconLines = CATEGORIES.map(
    (c) => `- **${c.id}** (${c.count}): ${c.names.map((n) => `\`${n}\``).join(', ')}`,
  );

  const otherLocales = LOCALES.filter((l) => l !== locale).map(
    (l) => `- [${LOCALE_META[l].label}](${absUrl(site, localePath(l, 'llms.txt', base))})`,
  );

  if (locale === 'zh-CN') {
    return `# ${PROJECT_META.displayName}（简体中文）

> ${PROJECT_META.iconCount} 个 16×16 单色图标、${PROJECT_META.categoryCount} 种分类，提供 Pixel 与 Smooth 双风格，支持 Web（Iconify 与 Tailwind CSS）、iOS（SwiftUI 与 UIKit）及 Android（VectorDrawable）。版本 ${PROJECT_META.version}。

## 代码生成关键规则

- 画布规范：16×16 画布与 14×14 安全区域（四边各留 1 单位边距），单色着色（Web 使用 \`currentColor\`、SwiftUI 使用 \`.foregroundStyle(...)\`、Android 使用 \`tint\`）。
- 两种风格：
  - **Pixel**：整数像素网格，在 16、32、48px 等倍数尺寸下最锐利。
  - **Smooth**：圆角描边与实心细节，适合 20、24px 等中间尺寸。
- 命名对照（以 \`chevron-down\` 为例）：
  - Iconify Pixel：\`pixel-me-icon:chevron-down\`（导入 \`@pixel-me/icon/iconify/pixel.json\`）
  - Iconify Smooth：\`pixel-me-icon-smooth:chevron-down\`（导入 \`@pixel-me/icon/iconify/smooth.json\`）
  - Tailwind CSS Pixel：\`icon-[pixel-me-icon--chevron-down]\`（前缀与名称之间为双连字符）
  - Tailwind CSS Smooth：\`icon-[pixel-me-icon-smooth--chevron-down]\`
  - iOS SwiftUI：\`PixelMeIcon(.chevronDown)\` / \`PixelMeIcon(.chevronDown, style: .smooth)\`
  - iOS UIKit：\`PixelMeIconGlyph.chevronDown.uiImage(size: 24, color: .label)\`
  - Android Pixel：\`R.drawable.pixel_me_icon_chevron_down\`
  - Android Smooth：\`R.drawable.pixel_me_icon_smooth_chevron_down\`
- 唯一来源：下方所有图标名称与 \`group\` 分类均直接来自 \`src/icons/*.json\`，请使用清单中的名称。
- 已移除旧版 API：不再提供 \`<pixel-icon>\`、\`dist/web/pixel-icon.min.js\`、独立 SVG 与 SVG sprite；Web 端一律改用 Iconify 或 Tailwind CSS。

## 完整文档

- [完整简体中文文档与 ${PROJECT_META.iconCount} 个图标跨平台对照表](${locUrl('llms-full.txt')})：一个纯文本文件，包含全部平台指南与所有合法图标标识符。

## 平台集成指南

${integrationLines.join('\n')}

## 参考资料

${referenceLines.join('\n')}
- [图标浏览器](${locUrl('icons')})：支持 Pixel / Smooth 对比、尺寸预览与各平台代码一键复制。

## 按分类整理的图标清单（共 ${PROJECT_META.iconCount} 个图标、${PROJECT_META.categoryCount} 种分类）

${groupedIconLines.join('\n')}

## 机器可读图标集

- [Iconify Pixel JSON](${rootUrl('iconify/pixel.json')})：完整 IconifyJSON 图标集（\`pixel-me-icon\`，${PROJECT_META.iconCount} 个 Pixel 图标）。
- [Iconify Smooth JSON](${rootUrl('iconify/smooth.json')})：完整 IconifyJSON 图标集（\`pixel-me-icon-smooth\`，${PROJECT_META.iconCount} 个 Smooth 图标）。

## 其他语言版本

${otherLocales.join('\n')}

## 源码仓库

- [GitHub Repository](${PROJECT_META.repoUrl})
`;
  }

  if (locale === 'zh-TW') {
    return `# ${PROJECT_META.displayName}（繁體中文）

> ${PROJECT_META.iconCount} 個 16×16 單色圖示、${PROJECT_META.categoryCount} 種分類，提供 Pixel 與 Smooth 雙風格，支援 Web（Iconify 與 Tailwind CSS）、iOS（SwiftUI 與 UIKit）及 Android（VectorDrawable）。版本 ${PROJECT_META.version}。

## 程式碼生成關鍵規則

- 畫布規範：16×16 畫布與 14×14 安全區域（四邊各留 1 單位邊距），單色著色（Web 使用 \`currentColor\`、SwiftUI 使用 \`.foregroundStyle(...)\`、Android 使用 \`tint\`）。
- 兩種風格：
  - **Pixel**：整數像素格線，在 16、32、48px 等倍數尺寸下最銳利。
  - **Smooth**：圓角描邊與實心細節，適合 20、24px 等中間尺寸。
- 命名對照（以 \`chevron-down\` 為例）：
  - Iconify Pixel：\`pixel-me-icon:chevron-down\`（匯入 \`@pixel-me/icon/iconify/pixel.json\`）
  - Iconify Smooth：\`pixel-me-icon-smooth:chevron-down\`（匯入 \`@pixel-me/icon/iconify/smooth.json\`）
  - Tailwind CSS Pixel：\`icon-[pixel-me-icon--chevron-down]\`（前綴與名稱之間為雙連字號）
  - Tailwind CSS Smooth：\`icon-[pixel-me-icon-smooth--chevron-down]\`
  - iOS SwiftUI：\`PixelMeIcon(.chevronDown)\` / \`PixelMeIcon(.chevronDown, style: .smooth)\`
  - iOS UIKit：\`PixelMeIconGlyph.chevronDown.uiImage(size: 24, color: .label)\`
  - Android Pixel：\`R.drawable.pixel_me_icon_chevron_down\`
  - Android Smooth：\`R.drawable.pixel_me_icon_smooth_chevron_down\`
- 唯一來源：下方所有圖示名稱與 \`group\` 分類均直接來自 \`src/icons/*.json\`，請勿捏造不存在的圖示名稱。
- 已移除舊版 API：不再提供 \`<pixel-icon>\`、\`dist/web/pixel-icon.min.js\`、獨立 SVG 與 SVG sprite；Web 端一律改用 Iconify 或 Tailwind CSS。

## 單檔完整上下文

- [完整繁體中文文件與 ${PROJECT_META.iconCount} 個圖示跨平台對照表](${locUrl('llms-full.txt')})：單一純文字檔整合全部平台指南與所有合法圖示識別符。

## 平台整合指南

${integrationLines.join('\n')}

## 參考資料

${referenceLines.join('\n')}
- [互動式圖示瀏覽器](${locUrl('icons')})：支援 Pixel / Smooth 對比、尺寸預覽與各平台程式碼一鍵複製。

## 依分類整理的圖示清單（共 ${PROJECT_META.iconCount} 個圖示、${PROJECT_META.categoryCount} 種分類）

${groupedIconLines.join('\n')}

## 機器可讀圖示集

- [Iconify Pixel JSON](${rootUrl('iconify/pixel.json')})：完整 IconifyJSON 圖示集（\`pixel-me-icon\`，${PROJECT_META.iconCount} 個 Pixel 圖示）。
- [Iconify Smooth JSON](${rootUrl('iconify/smooth.json')})：完整 IconifyJSON 圖示集（\`pixel-me-icon-smooth\`，${PROJECT_META.iconCount} 個 Smooth 圖示）。

## 其他語言版本

${otherLocales.join('\n')}

## 原始碼儲存庫

- [GitHub Repository](${PROJECT_META.repoUrl})
`;
  }

  if (locale === 'ja') {
    return `# ${PROJECT_META.displayName}（日本語）

> ${PROJECT_META.iconCount} 個の 16×16 モノクロアイコン（${PROJECT_META.categoryCount} カテゴリ）。Pixel / Smooth の 2 スタイルで Web（Iconify・Tailwind CSS）・iOS（SwiftUI・UIKit）・Android（VectorDrawable）に対応します。バージョン ${PROJECT_META.version}。

## コード生成時の重要ルール

- キャンバス：16×16 グリッドと 14×14 セーフエリア（四辺に 1 単位余白）。モノクロ専用（Web は \`currentColor\`、SwiftUI は \`.foregroundStyle(...)\`、Android は \`tint\`）。
- 2 つのスタイル：
  - **Pixel**：整数グリッド。16・32・48px など 16 の倍数サイズで最も鮮明です。
  - **Smooth**：丸みのあるストロークと塗りつぶしアクセント。20・24px などの中間サイズに適しています。
- 命名規則（例：\`chevron-down\`）：
  - Iconify Pixel：\`pixel-me-icon:chevron-down\`（\`@pixel-me/icon/iconify/pixel.json\` をインポート）
  - Iconify Smooth：\`pixel-me-icon-smooth:chevron-down\`（\`@pixel-me/icon/iconify/smooth.json\` をインポート）
  - Tailwind CSS Pixel：\`icon-[pixel-me-icon--chevron-down]\`（プレフィックスと名前の間はハイフン 2 つ）
  - Tailwind CSS Smooth：\`icon-[pixel-me-icon-smooth--chevron-down]\`
  - iOS SwiftUI：\`PixelMeIcon(.chevronDown)\` / \`PixelMeIcon(.chevronDown, style: .smooth)\`
  - iOS UIKit：\`PixelMeIconGlyph.chevronDown.uiImage(size: 24, color: .label)\`
  - Android Pixel：\`R.drawable.pixel_me_icon_chevron_down\`
  - Android Smooth：\`R.drawable.pixel_me_icon_smooth_chevron_down\`
- 単一ソース：以下の全アイコン名と \`group\` は \`src/icons/*.json\` から直接生成されています。存在しないアイコン名を創作しないでください。
- 廃止済み API：\`<pixel-icon>\`、\`dist/web/pixel-icon.min.js\`、単体 SVG、SVG スプライトは廃止されました。Web では必ず Iconify または Tailwind CSS を使用してください。

## 1 ファイル完全コンテキスト

- [日本語ドキュメント全文と全 ${PROJECT_META.iconCount} アイコン対応表](${locUrl('llms-full.txt')})：すべてのプラットフォームガイドとクロスプラットフォーム識別子一覧を 1 ファイルに統合。

## プラットフォームガイド

${integrationLines.join('\n')}

## リファレンス

${referenceLines.join('\n')}
- [インタラクティブ・アイコン一覧](${locUrl('icons')})：Pixel / Smooth 比較、サイズ確認、各プラットフォーム向けコードコピーに対応。

## カテゴリ別アイコン一覧（全 ${PROJECT_META.iconCount} アイコン・${PROJECT_META.categoryCount} カテゴリ）

${groupedIconLines.join('\n')}

## 機械可読アイコンコレクション

- [Iconify Pixel JSON](${rootUrl('iconify/pixel.json')})：\`pixel-me-icon\` フルコレクション（${PROJECT_META.iconCount} アイコン）。
- [Iconify Smooth JSON](${rootUrl('iconify/smooth.json')})：\`pixel-me-icon-smooth\` フルコレクション（${PROJECT_META.iconCount} アイコン）。

## その他の言語

${otherLocales.join('\n')}

## ソースリポジトリ

- [GitHub Repository](${PROJECT_META.repoUrl})
`;
  }

  return `# ${PROJECT_META.displayName}

> ${PROJECT_META.iconCount} monochrome 16×16 icons across ${PROJECT_META.categoryCount} categories in two styles (Pixel and Smooth) for Web (Iconify and Tailwind CSS), iOS (SwiftUI and UIKit), and Android (VectorDrawable). Version ${PROJECT_META.version}.

## Key Facts for Code Generation

- Canvas: 16×16 grid with a 14×14 safe area (1-unit margin on all sides). Monochrome only (\`currentColor\` on Web, \`.foregroundStyle(...)\` on SwiftUI, \`tint\` on Android).
- Two styles:
  - **Pixel**: integer grid; crispest at multiples of 16px (16, 32, 48).
  - **Smooth**: rounded strokes and filled accents; crisp at intermediate sizes (20, 24).
- Naming convention from an icon name (example: \`chevron-down\`):
  - Iconify Pixel: \`pixel-me-icon:chevron-down\` (import \`@pixel-me/icon/iconify/pixel.json\`)
  - Iconify Smooth: \`pixel-me-icon-smooth:chevron-down\` (import \`@pixel-me/icon/iconify/smooth.json\`)
  - Tailwind CSS Pixel: \`icon-[pixel-me-icon--chevron-down]\` (double hyphen between prefix and name)
  - Tailwind CSS Smooth: \`icon-[pixel-me-icon-smooth--chevron-down]\`
  - iOS SwiftUI: \`PixelMeIcon(.chevronDown)\` / \`PixelMeIcon(.chevronDown, style: .smooth)\`
  - iOS UIKit: \`PixelMeIconGlyph.chevronDown.uiImage(size: 24, color: .label)\`
  - Android Pixel: \`R.drawable.pixel_me_icon_chevron_down\`
  - Android Smooth: \`R.drawable.pixel_me_icon_smooth_chevron_down\`
- Single source of truth: every icon name and \`group\` below comes directly from \`src/icons/*.json\`. Do not invent icon names.
- Legacy APIs removed: \`<pixel-icon>\`, \`dist/web/pixel-icon.min.js\`, standalone SVG files, and SVG sprites are no longer shipped. Always use Iconify or Tailwind CSS on Web.

## Full Single-File Context

- [Complete documentation and full ${PROJECT_META.iconCount}-icon lookup table](${locUrl('llms-full.txt')}): Single plain-text file containing every platform guide plus all ${PROJECT_META.iconCount} icon identifiers across Web, iOS and Android.

## Platform Integrations

${integrationLines.join('\n')}

## Reference

${referenceLines.join('\n')}
- [Interactive Icon Explorer](${locUrl('icons')}): Visual browser with Pixel vs Smooth comparison, size preview, and multi-platform copy snippets.

## Icon Catalog by Group (${PROJECT_META.iconCount} icons, ${PROJECT_META.categoryCount} groups)

${groupedIconLines.join('\n')}

## Machine-Readable Icon Collections

- [Iconify Pixel JSON](${rootUrl('iconify/pixel.json')}): Full IconifyJSON collection (\`pixel-me-icon\`) with ${PROJECT_META.iconCount} Pixel icons.
- [Iconify Smooth JSON](${rootUrl('iconify/smooth.json')}): Full IconifyJSON collection (\`pixel-me-icon-smooth\`) with ${PROJECT_META.iconCount} Smooth icons.

## Other Languages

${otherLocales.join('\n')}

## Source Repository

- [GitHub Repository](${PROJECT_META.repoUrl}): Source definitions (\`src/icons/*.json\`), Swift Package, Android drawables, and build tools.
`;
}

export function buildLlmsFullTxt(
  site: URL | undefined,
  locale: Locale = DEFAULT_LOCALE,
  base = import.meta.env.BASE_URL,
): string {
  const locUrl = (p: string) => absUrl(site, localePath(locale, p, base));
  const docs = getDocsList(locale);

  const sections: string[] = [
    `# ${PROJECT_META.displayName} — Full Documentation & Icon Lookup (${LOCALE_META[locale].label}, v${PROJECT_META.version})`,
    '',
    `> Source: ${PROJECT_META.repoUrl}`,
    `> Index: ${locUrl('llms.txt')}`,
    `> Total icons: ${PROJECT_META.iconCount} across ${PROJECT_META.categoryCount} groups (derived directly from \`src/icons/*.json\`), available in Pixel and Smooth styles.`,
    '',
    '## Quick Naming Matrix',
    '',
    '| Platform | Pixel | Smooth |',
    '| --- | --- | --- |',
    '| Web (Iconify) | `pixel-me-icon:<name>` | `pixel-me-icon-smooth:<name>` |',
    '| Web (Tailwind CSS) | `icon-[pixel-me-icon--<name>]` | `icon-[pixel-me-icon-smooth--<name>]` |',
    '| iOS (SwiftUI) | `PixelMeIcon(.<camelName>)` | `PixelMeIcon(.<camelName>, style: .smooth)` |',
    '| iOS (UIKit) | `PixelMeIconGlyph.<camelName>.uiImage(size: 16, color: .label)` | `PixelMeIconGlyph.<camelName>.uiImage(size: 16, color: .label, style: .smooth)` |',
    '| Android (Drawable) | `R.drawable.pixel_me_icon_<snake_name>` | `R.drawable.pixel_me_icon_smooth_<snake_name>` |',
  ];

  for (const doc of docs) {
    sections.push('', '---', '', `<!-- Source: ${doc.file} | URL: ${locUrl(`docs/${doc.slug}.md`)} -->`, '');
    sections.push(getRawDocMarkdown(doc.slug, locale).trim());
  }

  sections.push(
    '',
    '---',
    '',
    `# Complete Machine-Readable Icon Index (${ICONS.length} icons)`,
    '',
    'Generated directly from `src/icons/*.json`. Every row below is guaranteed to exist in both Pixel and Smooth styles.',
    '',
    '| name | group | swift | android_pixel | android_smooth |',
    '| --- | --- | --- | --- | --- |',
  );

  for (const icon of ICONS) {
    sections.push(
      `| \`${icon.name}\` | \`${icon.group}\` | \`.${icon.camelName}\` | \`${icon.androidPixel}\` | \`${icon.androidSmooth}\` |`,
    );
  }

  sections.push('');
  return sections.join('\n');
}
