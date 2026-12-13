export function designMetadata(compiled, version) {
  return {
    version,
    grid: [16, 16],
    safeArea: [1, 1, 14, 14],
    mode: 'mono',
    variants: ['pixel', 'smooth'],
    count: compiled.length,
    icons: Object.fromEntries(
      compiled.map(icon => [
        icon.name,
        {
          name: icon.name,
          camelName: icon.camelName,
          label: icon.label,
          group: icon.group,
          source: icon.source,
          grid: icon.grid,
          path: icon.path,
          rects: icon.rects,
          pixels: icon.pixels,
          smooth: {
            strokeWidth: icon.smoothCompiled.strokeWidth,
            strokePath: icon.smoothCompiled.strokePath,
            fillPath: icon.smoothCompiled.fillPath,
            shapes: icon.smooth.shapes,
          },
        },
      ])
    ),
  };
}
