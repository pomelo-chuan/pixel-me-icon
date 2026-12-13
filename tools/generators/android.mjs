// Both Android Views and Compose read these same native VectorDrawables.
function drawable(paths) {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="16dp" android:height="16dp"
    android:viewportWidth="16" android:viewportHeight="16">
${paths.join('\n')}
</vector>
`;
}

function filledPath(path) {
  return `    <path android:fillColor="#FF000000" android:pathData="${path}" />`;
}

export function* androidDrawables(compiled) {
  for (const { name, path, smoothCompiled } of compiled) {
    const id = name.replaceAll('-', '_');
    // The contour winding preserves holes with Android's default non-zero fill on API 21+.
    yield [`pixel_me_icon_${id}.xml`, drawable([filledPath(path)])];
    const { strokePath, strokeWidth, fillPath } = smoothCompiled;
    const paths = [];
    if (strokePath) {
      paths.push(`    <path android:strokeColor="#FF000000" android:strokeWidth="${strokeWidth}"
        android:strokeLineCap="round" android:strokeLineJoin="round"
        android:pathData="${strokePath}" />`);
    }
    if (fillPath) paths.push(filledPath(fillPath));
    yield [`pixel_me_icon_smooth_${id}.xml`, drawable(paths)];
  }
}
