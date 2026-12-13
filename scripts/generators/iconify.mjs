import { validateIconSet } from '@iconify/utils/lib/icon-set/validate';

function buildSmoothInnerMarkup(sc) {
  let inner = '';
  if (sc.strokePath) {
    inner += `<path fill="none" stroke="currentColor" stroke-width="${sc.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" d="${sc.strokePath}"/>`;
  }
  if (sc.fillPath) {
    inner += `<path fill="currentColor" stroke="none" d="${sc.fillPath}"/>`;
  }
  return inner;
}

export function iconifyCollections(compiled) {
  // Iconify supplies the outer SVG, so every body carries its own paint attributes.
  const categories = Object.create(null);
  for (const { group, name } of compiled) {
    (categories[group] ??= []).push(name);
  }

  function collection(variant, prefix, renderBody) {
    const data = {
      prefix,
      info: {
        name: variant === 'pixel' ? 'Pixel Icon' : 'Pixel Icon Smooth',
        author: { name: 'Pixel Icon contributors' },
        license: { title: 'MIT', spdx: 'MIT' },
        total: compiled.length,
        height: 16,
        palette: false,
      },
      width: 16,
      height: 16,
      icons: Object.fromEntries(compiled.map(icon => [icon.name, { body: renderBody(icon) }])),
      categories,
    };
    return validateIconSet(data);
  }

  return {
    pixel: collection('pixel', 'pixel-icon', icon =>
      `<path fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges" d="${icon.path}"/>`),
    smooth: collection('smooth', 'pixel-icon-smooth', icon => buildSmoothInnerMarkup(icon.smoothCompiled)),
  };
}
