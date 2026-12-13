import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
const aapt = process.env.AAPT2 || (sdk ? join(sdk, 'build-tools/35.0.0/aapt2') : 'aapt2');
const platform = process.env.ANDROID_JAR || (sdk && join(sdk, 'platforms/android-35/android.jar'));
if (!platform) throw new Error('Set ANDROID_HOME or provide AAPT2 and ANDROID_JAR.');

const dir = mkdtempSync(join(tmpdir(), 'pixel-me-icon-android-'));
const run = (...args) => execFileSync(aapt, args, { encoding: 'utf8' });
try {
  const manifest = join(dir, 'AndroidManifest.xml');
  const resources = join(dir, 'resources.zip');
  const apk = join(dir, 'resources.apk');
  writeFileSync(manifest, '<manifest package="io.github.pomelochuan.pixelmeicon"><application/></manifest>');
  run('compile', '--dir', 'dist/android/res', '-o', resources);
  run('link', '-I', platform, '--manifest', manifest, '--min-sdk-version', '21', '--no-version-vectors', '-o', apk, resources);
  const table = run('dump', 'resources', apk);
  const actual = [...table.matchAll(/\bdrawable\/(pixel_me_icon_\w+)\s/g)].map(m => m[1]);
  const { icons, variants } = JSON.parse(readFileSync('dist/meta/icons.json', 'utf8'));
  const expected = Object.keys(icons).flatMap(name =>
    variants.map(style => `${style === 'pixel' ? 'pixel_me_icon' : 'pixel_me_icon_smooth'}_${name.replaceAll('-', '_')}`)
  );
  assert.deepEqual(actual.sort(), expected.sort());
  console.log(`✓ Compiled and linked ${expected.length} drawables with AAPT2`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
