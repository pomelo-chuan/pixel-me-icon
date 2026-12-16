// Exercise the actual npm tarball in an isolated consumer (no workspace resolution).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const npm = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], { encoding: 'utf8' });
const dir = mkdtempSync(join(tmpdir(), 'pixel-me-icon-web-'));
const write = (file, body) => writeFileSync(join(dir, file), body);
try {
  const [pack] = JSON.parse(npm('pack', '--ignore-scripts', '--json', '--pack-destination', dir));
  assert.equal(pack.name, '@pixel-me/icon');
  assert.equal(pack.filename, `pixel-me-icon-${pack.version}.tgz`);
  assert.deepEqual(pack.files.map(({ path }) => path).sort(), [
    'LICENSE',
    'README.md',
    'dist/iconify/pixel.json',
    'dist/iconify/smooth.json',
    ...['pixel', 'smooth'].flatMap(style => {
      const set = JSON.parse(readFileSync(`dist/iconify/${style}.json`, 'utf8'));
      return Object.keys(set.icons).map(name => `dist/svg/${style}/${name}.svg`).sort();
    }),
    'package.json',
    'tools/tailwind.cjs',
  ]);
  write('package.json', JSON.stringify({ private: true }));
  const guide = readFileSync('docs/tailwind.md', 'utf8').split('<!-- /quick-start -->')[0];
  const blocks = [...guide.matchAll(/^```(\w+)\r?\n([\s\S]*?)^```/gm)];
  const snippets = lang => blocks.filter(block => block[1] === lang).map(block => block[2]);
  const [link, button] = snippets('jsx');
  mkdirSync(join(dir, 'app'));
  write('app/HomeLink.jsx', link);
  write('app/FavoriteButton.tsx', button);
  write('index.html', '<span class="text-red-500 icon-[pixel-me-icon--home] icon-[pixel-me-icon-smooth--chevron-down]"></span>');
  write('check.mjs', `
    import assert from 'node:assert/strict';
    import { createRequire } from 'node:module';
    import { readFileSync } from 'node:fs';
    import { addCollection, getIcon } from 'iconify-icon';
    const require = createRequire(import.meta.url);
    for (const style of ['pixel', 'smooth']) {
      const set = require('@pixel-me/icon/iconify/' + style + '.json');
      addCollection(set);
      for (const [name, { body }] of Object.entries(set.icons)) {
        assert.equal(getIcon(set.prefix + ':' + name)?.body, body);
        const file = require.resolve('@pixel-me/icon/svg/' + style + '/' + name + '.svg');
        assert.equal(readFileSync(file, 'utf8').trim(),
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">' + body + '</svg>');
      }
    }
  `);
  for (const version of [3, 4]) {
    const packages = version === 3 ? ['tailwindcss@3.4.19'] : ['tailwindcss@4.3.5', '@tailwindcss/cli@4.3.5'];
    npm('install', '--prefix', dir, '--no-fund', '--no-audit', '--no-save', '--ignore-scripts',
      join(dir, pack.filename), 'iconify-icon@3.0.5', '@iconify/tailwind@1.2.0', ...packages);
    execFileSync(process.execPath, ['check.mjs'], { cwd: dir, stdio: 'inherit' });
    if (version === 3) {
      write('tailwind.config.cjs', snippets('js')[0]);
      write('input.css', '@tailwind components; @tailwind utilities;');
    } else {
      rmSync(join(dir, 'tailwind.config.cjs'));
      write('input.css', snippets('css')[0]);
    }
    execFileSync(join(dir, 'node_modules/.bin/tailwindcss'), ['-i', 'input.css', '-o', 'output.css'], { cwd: dir, stdio: 'inherit' });
    const css = readFileSync(join(dir, 'output.css'), 'utf8');
    assert.match(css, /pixel-me-icon--home/);
    assert.match(css, /pixel-me-icon-smooth--chevron-down/);
    assert.doesNotMatch(css, /pixel-me-icon--settings/);
    assert.match(css, /pixel-me-icon-smooth--home/);
    assert.match(css, /pixel-me-icon--star\\\]/);
    assert.match(css, /pixel-me-icon--star-filled/);
    assert.equal(css.match(/data:image\/svg\+xml/g)?.length, 5);
    console.log(`✓ Packed Iconify collections and Tailwind ${version} masks`);
  }
  if (process.env.PACK_OUTPUT_DIR) {
    copyFileSync(join(dir, pack.filename), join(process.env.PACK_OUTPUT_DIR, pack.filename));
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
