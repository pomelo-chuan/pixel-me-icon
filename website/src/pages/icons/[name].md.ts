import type { APIRoute } from 'astro';
import { getDocsList, withBase } from '../../lib/docs';
import { ICONS, PROJECT_META, renderIconSvg, type IconEntry } from '../../lib/icons';

export function getStaticPaths() {
  return ICONS.map((icon) => ({ params: { name: icon.name }, props: { icon } }));
}

export const GET: APIRoute = ({ props, site }) => {
  const icon: IconEntry = props.icon;
  const url = (path: string) => new URL(withBase(path), site).href;
  const lines = [
    `# Pixel Me Icon: ${icon.name}`,
    '',
    `- Package: \`${PROJECT_META.name}@${PROJECT_META.version}\``,
    `- Category: ${icon.group}`,
    '- Canvas: 16x16, monochrome, `currentColor`',
  ];
  for (const style of ['pixel', 'smooth'] as const) {
    const variant = style === 'pixel' ? 'Pixel' : 'Smooth';
    lines.push(
      '', `## ${variant}`, '',
      `- Iconify: \`${icon[`iconify${variant}`]}\``,
      `- Tailwind CSS: \`${icon[`tailwind${variant}`]}\``,
      `- SwiftUI: \`${icon[`swift${variant}`]}\``,
      `- Android: \`R.drawable.${icon[`android${variant}`]}\``,
      '', '```svg', renderIconSvg(icon.name, { style }), '```',
    );
  }
  lines.push(
    '',
    '## Documentation',
    '',
    'For installation and setup, follow the guide for your platform.',
    '',
    ...getDocsList('en')
      .filter((doc) => doc.section === 'Integrations')
      .map((doc) => `- [${doc.shortTitle}](${url(`docs/${doc.slug}.md`)})`),
    `- [AI documentation index](${url('llms.txt')})`,
  );
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
