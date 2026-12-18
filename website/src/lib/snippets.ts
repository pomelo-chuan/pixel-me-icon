export type Style = 'pixel' | 'smooth';

function toSnakeCase(name: string): string {
  return name.replaceAll('-', '_');
}

export function toCamelCase(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

export function identifiers(name: string, style: Style) {
  const smooth = style === 'smooth';
  const prefix = smooth ? 'pixel-me-icon-smooth' : 'pixel-me-icon';
  const glyph = '.' + toCamelCase(name);
  return {
    iconify: `${prefix}:${name}`,
    tailwind: `icon-[${prefix}--${name}]`,
    android: `${toSnakeCase(prefix)}_${toSnakeCase(name)}`,
    glyph,
    swift: `PixelMeIcon(${glyph}${smooth ? ', style: .smooth' : ''})`,
  };
}

type Token = string | { kind: 'type' | 'key' | 'value' | 'number'; text: string };
const type = (text: string): Token => ({ kind: 'type', text });
const key = (text: string): Token => ({ kind: 'key', text });
const value = (text: string): Token => ({ kind: 'value', text });

export function snippetTokens(name: string, style: Style, size: number): Token[][] {
  const id = identifiers(name, style);
  return [
    [value(name)],
    ['<', type('iconify-icon'), ' ', key('icon'), '=', value(`"${id.iconify}"`),
      ' ', key('width'), '=', value(`"${size}"`), '></', type('iconify-icon'), '>'],
    ['<', type('span'), ' ', key('class'), '=', value(`"${id.tailwind} text-[${size}px]"`),
      ' ', key('aria-hidden'), '=', value('"true"'), '></', type('span'), '>'],
    [type('PixelMeIcon'), '(', value(id.glyph), ', ', key('size'), ': ', { kind: 'number', text: String(size) },
      ...(style === 'smooth' ? [', ', key('style'), ': ', value('.smooth')] : []), ')'],
    [type('R'), '.', key('drawable'), '.', value(id.android)],
  ];
}
