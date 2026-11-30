import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const cliEntry = process.env.OPENPENCIL_CLI || './node_modules/@open-pencil/cli/bin/openpencil.js';
const require = createRequire(cliEntry);
const { fontManager } = await import(pathToFileURL(require.resolve('@open-pencil/core/text')));

let corpus = readFileSync(new URL('./design.mjs', import.meta.url), 'utf8');
const iconsDir = new URL('../icons', import.meta.url);
for (const file of readdirSync(iconsDir)) {
  if (file.endsWith('.json')) corpus += readFileSync(new URL(join('../icons', file), import.meta.url), 'utf8');
}
corpus += 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789·×•/:-_+#%()[]{}.,!?→↗✓ ';
const uniqueChars = [...new Set(corpus)].join('');

const fonts = [
  ['PingFang SC', 'Regular', 'PingFang SC:style=Regular'],
  ['PingFang SC', 'Bold', 'PingFang SC:style=Semibold'],
  ['Arial', 'Regular', 'Arial:style=Regular'],
  ['Arial', 'Bold', 'Arial:style=Bold'],
  ['Menlo', 'Regular', 'Menlo:style=Regular'],
  ['Menlo', 'Bold', 'Menlo:style=Bold'],
];

for (const [family, style, query] of fonts) {
  const [file, index] = execFileSync('fc-match', ['-f', '%{file}\n%{index}', query], { encoding: 'utf8' }).trim().split('\n');
  const subset = execFileSync('hb-subset', [file, `--face-index=${index}`, `--text=${uniqueChars}`, '--output-file=-'], {
    maxBuffer: 16 * 1024 * 1024,
  });
  fontManager.markLoaded(family, style, subset.buffer.slice(subset.byteOffset, subset.byteOffset + subset.byteLength));
}
