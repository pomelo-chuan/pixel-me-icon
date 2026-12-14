// Extract build-time data only. Never ship the full collection to filter it at runtime.
import { getIcons } from '@iconify/utils/lib/icon-set/get-icons';
import { validateIconSet } from '@iconify/utils/lib/icon-set/validate';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

export function subset(style, names) {
  if (!['pixel', 'smooth'].includes(style) || !names.length) {
    throw new Error('Usage: npm run --silent subset -- <pixel|smooth> <name> [name...]');
  }
  const collection = require(`@pixel-me/icon/iconify/${style}.json`);
  const unique = [...new Set(names)].sort();
  const missing = unique.filter(name => !Object.hasOwn(collection.icons, name));
  if (missing.length) throw new Error(`Unknown icons: ${missing.join(', ')}`);
  return validateIconSet(getIcons(collection, unique));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(subset(process.argv[2], process.argv.slice(3))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
