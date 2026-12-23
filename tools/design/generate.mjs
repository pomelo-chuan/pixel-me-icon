import { mergeRects } from '../core/contour.mjs';
import { parsePathToCommands } from '../core/smooth.mjs';
import { loadAndValidateIcons } from '../core/validate.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function runOpenPencil(args, { withFonts = false } = {}) {
  const local = resolve('tools/design/node_modules/.bin/openpencil');
  const cli = realpathSync(process.env.OPENPENCIL_CLI ||
    (existsSync(local) ? local : execFileSync('which', ['openpencil'], { encoding: 'utf8' }).trim()));
  const fontLoader = new URL('./local-fonts.mjs', import.meta.url).href;
  const nodeFlags = withFonts ? ['--import', fontLoader] : [];
  execFileSync(process.execPath, [...nodeFlags, cli, ...args], {
    stdio: 'inherit',
    env: { ...process.env, OPENPENCIL_CLI: cli },
  });
}

const additions = [
  'x', 'twitter',
  'heading-1', 'heading-2', 'heading-3', 'paragraph', 'text-color', 'list-unordered',
  'indent-increase', 'indent-decrease', 'horizontal-rule', 'keyboard-hide', 'sticky-note-check', 'sticky-note-edit',
  'arrow-up-left', 'arrow-down-left', 'arrow-down-right', 'ellipsis-vertical', 'external-link', 'menu-left',
  'plus-circle', 'minus-circle', 'plus-square', 'minus-square', 'move', 'grip-vertical',
  'cut', 'rotate-left', 'rotate-right', 'duplicate', 'unlink', 'folder-plus',
  'folder-minus', 'file-text', 'file-image', 'file-minus', 'clipboard', 'user-plus',
  'user-minus', 'user-circle', 'log-in', 'log-out', 'alert-circle', 'ban',
  'toggle-left', 'toggle-right', 'heart-filled', 'star-filled', 'bookmark-filled', 'image',
  'video', 'headphones', 'volume-low', 'volume-zero', 'alarm-clock-off', 'timer-off',
  'calendar-plus', 'calendar-check', 'calendar-days', 'reset', 'battery-full', 'battery-low',
  'battery-charging', 'bluetooth-off', 'airplane', 'sync', 'laptop', 'tablet',
  'watch', 'mouse', 'printer', 'hard-drive', 'reply', 'forward',
  'inbox', 'mail-open', 'message-circle', 'bell-ring', 'file-check', 'file-search',
  'file-archive', 'folder-check', 'folder-search', 'folder-lock', 'panels', 'columns',
  'rows', 'sort-ascending', 'list-filter', 'filter-off', 'align-justify', 'text',
  'type', 'remove-formatting', 'list-check', 'text-cursor', 'dashboard', 'chart-area',
  'chart-bar-horizontal', 'chart-scatter', 'gauge', 'report', 'coffee', 'cup',
  'apple', 'cake', 'pizza', 'cookie', 'cat', 'dog',
  'chick', 'fish', 'bone', 'egg', 'ghost', 'alien',
  'gem', 'chest', 'potion', 'joystick', 'leaf', 'tree',
  'flower', 'sprout', 'cactus', 'mushroom', 'bed', 'sleep',
  'focus', 'coffee-break', 'hourglass-end', 'flame',
];

const originalNames = [
  // navigation
  'home', 'menu', 'list', 'app-grid', 'ellipsis', 'close',
  'check', 'chevron-left', 'chevron-right', 'chevron-up', 'chevron-down', 'caret-left',
  'caret-right', 'caret-up', 'caret-down', 'arrow-left', 'arrow-right', 'arrow-up',
  'arrow-down', 'arrow-up-right',
  // editing
  'edit', 'trash', 'copy', 'paste', 'save', 'undo',
  'redo', 'eraser', 'backspace', 'crop', 'layers',
  // view
  'search', 'filter', 'sort', 'sliders', 'eye', 'eye-off',
  'maximize', 'minimize', 'zoom-in', 'zoom-out', 'refresh', 'swap',
  // status
  'info', 'help', 'alert-triangle', 'check-circle', 'close-circle', 'loading-ring',
  'square', 'check-square', 'circle', 'radio-checked',
  // files
  'folder', 'folder-open', 'file', 'license', 'archive', 'attachment',
  'link', 'share', 'upload', 'download',
  // communication
  'user', 'users', 'message', 'send', 'phone', 'email',
  'bell', 'bell-off',
  // time
  'clock', 'hours-24', 'calendar', 'date-format', 'timer', 'stopwatch',
  'alarm-clock', 'hourglass', 'history',
  // media
  'play', 'pause', 'stop', 'skip-back', 'skip-forward', 'repeat-all',
  'repeat-one', 'shuffle', 'music', 'music-off', 'volume', 'volume-off',
  'vibrate', 'vibrate-off',
  // system
  'settings', 'globe', 'monitor', 'screensaver', 'lightbulb', 'smartphone',
  'wifi', 'wifi-off', 'cloud-check', 'cloud-off', 'battery', 'bluetooth',
  'power', 'scan', 'lock', 'unlock', 'shield', 'key', 'fingerprint',
  // appearance
  'scene', 'camera', 'palette', 'brush', 'contrast', 'sun',
  'moon',
  // nature
  'cloud', 'cloud-rain', 'snowflake', 'wind', 'sunrise', 'sunset',
  'thermometer', 'droplet', 'location', 'mountain', 'altitude', 'barometer',
  'ruler',
  // data
  'chart-line', 'chart-bar', 'chart-pie', 'activity', 'trending-up', 'trending-down',
  // finance
  'wallet', 'coins', 'credit-card', 'banknote', 'calculator', 'receipt',
  'plus', 'minus', 'multiply', 'divide', 'equals', 'percent',
  'hash',
  // marks
  'heart', 'star', 'sparkle', 'bookmark', 'flag', 'pin',
  'tag',
  // game
  'paw', 'trophy', 'gamepad', 'dice', 'crown', 'medal',
  'target', 'gift', 'restart',
  // development
  'code', 'terminal', 'braces', 'brackets', 'file-code', 'file-diff',
  'git-branch', 'git-commit', 'git-merge', 'git-pull-request', 'github', 'bug',
  'wrench', 'flask', 'database', 'server', 'cpu', 'package',
  'npm', 'rocket', 'puzzle', 'plug', 'workflow', 'command',
  'keyboard', 'book', 'bot', 'sidebar-on', 'sidebar-off', 'panel-bottom',
  'split-horizontal', 'split-vertical', 'pixel-me',
  // ai
  'brain', 'wand', 'zap', 'orbit', 'network', 'blocks',
  'compass', 'message-plus', 'messages', 'mic', 'mic-off', 'audio-lines',
  'thumb-up', 'thumb-down', 'at-sign', 'slash-command', 'quote', 'clipboard-check',
  // notes
  'sticky-note', 'sticky-note-plus', 'notebook', 'file-plus', 'pin-off', 'highlighter', 'bold',
  'italic', 'underline', 'strikethrough', 'heading', 'list-ordered', 'list-todo',
  'align-left', 'align-center', 'align-right', 'indent', 'outdent', 'table',
];

const weather = [
  'cloud-sun', 'cloud-moon', 'clouds', 'cloud-drizzle', 'cloud-rain-light', 'cloud-rain-heavy',
  'cloud-sun-rain', 'cloud-moon-rain', 'cloud-freezing-rain', 'cloud-sleet', 'cloud-sun-snow', 'cloud-moon-snow',
  'cloud-snow-light', 'cloud-snow', 'cloud-snow-heavy', 'blizzard', 'cloud-hail', 'cloud-lightning-hail',
  'cloud-lightning', 'cloud-lightning-rain', 'fog', 'haze', 'smoke', 'dust',
  'dust-storm', 'wind-gust', 'tornado', 'hurricane', 'thermometer-hot', 'thermometer-cold',
  'uv-index', 'air-quality', 'precipitation-chance', 'rainfall', 'cloud-unknown',
];
const aiBrands = [
  'codex', 'skydive', 'gemini', 'grok', 'claude', 'qwen',
  'anthropic', 'openai', 'google', 'meta', 'minimax', 'kimi',
  'alibaba', 'z-ai', 'deepseek', 'amazon', 'spacex-ai', 'tencent',
  'inclusion-ai', 'reflection', 'thinking-machines', 'mistral', 'upstage', 'nvidia',
  'doubao', 'perplexity', 'copilot', 'yuanbao', 'hunyuan', 'chatglm',
  'notebook-lm', 'openclaw', 'claude-code', 'cursor', 'github-copilot', 'opencode',
  'mcp', 'ollama', 'hugging-face', 'openrouter', 'microsoft', 'bytedance',
  'midjourney',
];
const interfaceAndLifestyle = [
  'language', 'qr-code', 'scan-line', 'share-2', 'grip-horizontal', 'expand',
  'collapse', 'chevrons-up', 'chevrons-right', 'chevrons-down', 'chevrons-left', 'panel-left',
  'panel-right', 'panel-top', 'layout-grid', 'layout-list', 'sun-dim', 'sun-bright',
  'sun-moon', 'lightbulb-off', 'monitor-off', 'screen-rotation', 'battery-empty', 'battery-medium',
  'signal', 'signal-off', 'shield-check', 'shield-alert', 'smile', 'frown',
  'meh', 'laugh', 'angry', 'surprised', 'rabbit', 'duck',
  'fox', 'panda', 'penguin', 'hamster', 'cherry', 'strawberry',
  'watermelon', 'bread', 'burger', 'ice-cream', 'sword', 'shield-game',
  'heart-half', 'coin', 'castle', 'crystal', 'tent', 'campfire',
  'island', 'cabin', 'rainbow', 'planet',
];
const weatherDetails = [
  'cloud-sun-light', 'cloud-moon-light', 'cloud-sun-rain-heavy', 'cloud-sun-sleet', 'cloud-moon-rain-heavy', 'cloud-moon-sleet',
  'cloud-rain-storm', 'cloud-rain-extreme', 'cloud-lightning-heavy', 'fog-dense', 'haze-heavy', 'frost',
  'shirt', 'sunglasses', 'car-wash', 'running', 'mask', 'pollen',
  'laundry', 'fishing', 'medicine', 'sunscreen', 'window-open', 'mosquito',
  'cold-wave', 'drought', 'wildfire', 'landslide', 'road-ice', 'tsunami',
  'strong-wind', 'lightning-alert', 'map', 'locate', 'satellite', 'satellite-dish',
  'route', 'isobars', 'wind-flow', 'cloud-cover', 'cloud-height', 'snow-depth',
  'snowfall', 'solar-radiation', 'daylight', 'water-temperature', 'tide',
];
const weatherApp = [
  'cloud-sun-lightning', 'cloud-sun-fog', 'cloud-sun-drizzle', 'cloud-moon-lightning', 'cloud-moon-fog', 'cloud-moon-drizzle',
  'humidity', 'dew-point', 'feels-like', 'visibility', 'celsius', 'fahrenheit',
  'radar', 'wind-direction', 'windsock', 'umbrella', 'cloud-alert', 'flood',
  'waves', 'heatwave', 'moonrise', 'moonset', 'moon-new', 'moon-waxing-crescent',
  'moon-first-quarter', 'moon-waxing-gibbous', 'moon-full', 'moon-waning-gibbous', 'moon-last-quarter', 'moon-waning-crescent',
];
const weatherAndLifestyle = [...weatherDetails, ...weatherApp];
const travel = [
  'car', 'taxi', 'bus', 'truck', 'van', 'motorcycle',
  'bicycle', 'scooter', 'walking', 'wheelchair', 'train', 'subway',
  'tram', 'cable-car', 'ship', 'sailboat', 'helicopter', 'airplane-takeoff',
  'airplane-landing', 'traffic-light', 'traffic-cone', 'parking', 'fuel', 'charging-station',
  'road', 'map-pin', 'map-pin-off', 'navigation', 'signpost', 'milestone',
  'luggage', 'backpack', 'passport', 'ticket', 'hotel', 'beach',
];
const christmas = [
  'christmas-tree', 'santa-hat', 'santa-claus', 'snowman', 'reindeer', 'gingerbread',
  'wreath', 'ornament', 'stocking', 'jingle-bells', 'holly', 'candy-cane',
  'candle', 'fireplace', 'sleigh', 'snow-globe', 'ribbon-bow', 'christmas-lights',
  'mittens', 'scarf', 'beanie', 'ice-skate', 'gift-sack', 'angel',
];
const orderedNames = [...christmas, ...travel, ...weatherAndLifestyle, ...interfaceAndLifestyle, ...aiBrands, ...weather, ...additions, ...originalNames];
const iconMap = new Map(loadAndValidateIcons().map(icon => [icon.name, icon]));
if (new Set(orderedNames).size !== iconMap.size || orderedNames.length !== iconMap.size ||
    orderedNames.some(name => !iconMap.has(name))) {
  throw new Error('Design order must contain every icon exactly once.');
}

const C = {
  paper: '#f7f5ed',
  card: '#ffffff',
  cardSoft: '#efede2',
  ink: '#243c34',
  muted: '#53695b',
  green: '#365e4a',
  greenSoft: '#e4ede6',
  mint: '#a0d5b6',
  line: '#d8ddd0',
  board: '#192b25',
  boardCard: '#223730',
  boardWell: '#15241f',
  boardRule: '#375046',
  white: '#f4f2dd',
  cream: '#fff1d3',
  amber: '#d98236',
  coral: '#d96b52',
  sky: '#4b86a8',
  skySoft: '#e4eff5',
  amberSoft: '#faeadd',
  purpleSoft: '#ede6f5',
  purple: '#6b4f9c',
};

let serial = 0;
const nextId = () => `pi${++serial}`;

function node(parent, type, name, x, y, width, height, rest = {}) {
  const n = { id: nextId(), type, name, x, y, width, height, ...rest };
  parent.children.push(n);
  return n;
}

const frame = (parent, name, x, y, w, h, fill = '#00000000', radius = 0, extra = {}) =>
  node(parent, 'frame', name, x, y, w, h, { layout: 'none', children: [], fill, cornerRadius: radius, clip: radius > 0, ...extra });

const box = (parent, name, x, y, w, h, fill, radius = 0, extra = {}) =>
  node(parent, 'rectangle', name, x, y, w, h, { fill, cornerRadius: radius, ...extra });

function text(parent, value, x, y, size, color = C.ink, bold = false, face) {
  const family = face ?? (/[^\x00-\x7f]/.test(value) ? 'PingFang SC' : 'Arial');
  return node(parent, 'text', value, x, y, undefined, undefined, {
    content: value,
    fontFamily: family,
    fontSize: size,
    fontWeight: bold ? 700 : 400,
    fill: color,
  });
}

const mono = (parent, value, x, y, size = 11, color = C.muted, bold = false) =>
  text(parent, value, x, y, size, color, bold, 'Menlo');

// =========================================================================
// PIXEL ICON RENDERER
// =========================================================================
function drawPixelIcon(parent, icon, x, y, unit, color = C.green) {
  const g = frame(parent, `pixel:${icon.name}`, x, y, 16 * unit, 16 * unit);
  const rects = mergeRects(icon.pixels);
  if (!rects.length) return g;
  const left = Math.min(...rects.map(r => r[0]));
  const top = Math.min(...rects.map(r => r[1]));
  const right = Math.max(...rects.map(r => r[0] + r[2]));
  const bottom = Math.max(...rects.map(r => r[1] + r[3]));
  if (rects.length === 1) {
    box(g, icon.name, left * unit, top * unit, (right - left) * unit, (bottom - top) * unit, color);
  } else {
    const geometry = rects.map(([rx, ry, rw, rh]) => `M${rx - left} ${ry - top}h${rw}v${rh}h-${rw}Z`).join(' ');
    node(g, 'path', icon.name, left * unit, top * unit, (right - left) * unit, (bottom - top) * unit, { fill: color, geometry });
  }
  return g;
}

// =========================================================================
// SMOOTH VECTOR ICON RENDERER (Exact SVG Path -> OpenPencil VectorNetwork)
// =========================================================================
function normalizeAndScalePath(d, unit) {
  const xs = [], ys = [];
  const parts = parsePathToCommands(d).map(([op, ...points]) => {
    if (op === 'Z') return op;
    // OpenPencil sizes vector networks using endpoints, excluding handles.
    xs.push(points.at(-2) * unit);
    ys.push(points.at(-1) * unit);
    return op + points.map(v => Number((v * unit).toFixed(4))).join(' ');
  });
  return {
    geometry: parts.join(' '),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

function drawSmoothIcon(parent, icon, x, y, unit, color = C.green) {
  const g = frame(parent, `smooth:${icon.name}`, x, y, 16 * unit, 16 * unit);
  const spec = icon.smooth;
  if (!spec || !spec.shapes) return g;
  const baseW = (spec.strokeWidth ?? 1.5) * unit;

  spec.shapes.forEach((sh, idx) => {
    const isFill = Boolean(sh.fill);
    const styleProps = isFill
      ? { fill: color }
      : {
          stroke: {
            fill: color,
            thickness: baseW,
            cap: 'round',
            join: 'round',
            align: 'center',
          },
        };

    if (sh.type === 'circle') {
      const d = sh.r * 2 * unit;
      node(g, 'ellipse', `s${idx}`, (sh.cx - sh.r) * unit, (sh.cy - sh.r) * unit, d, d, styleProps);
    } else if (sh.type === 'ellipse') {
      node(
        g,
        'ellipse',
        `s${idx}`,
        (sh.cx - sh.rx) * unit,
        (sh.cy - sh.ry) * unit,
        sh.rx * 2 * unit,
        sh.ry * 2 * unit,
        styleProps
      );
    } else if (sh.type === 'rect') {
      node(
        g,
        'rectangle',
        `s${idx}`,
        sh.x * unit,
        sh.y * unit,
        sh.width * unit,
        sh.height * unit,
        { cornerRadius: (sh.rx ?? 0) * unit, ...styleProps }
      );
    } else if (sh.type === 'line') {
      const d = `M${sh.x1} ${sh.y1}L${sh.x2} ${sh.y2}`;
      const { geometry, width, height } = normalizeAndScalePath(d, unit);
      node(g, 'path', `s${idx}`, 0, 0, width, height, { geometry, ...styleProps });
    } else if (sh.type === 'path') {
      const { geometry, width, height } = normalizeAndScalePath(sh.d, unit);
      node(g, 'path', `s${idx}`, 0, 0, width, height, { geometry, ...styleProps });
    }
  });
  return g;
}

// =========================================================================
// GRID & UI HELPERS
// =========================================================================
function drawPixelGrid(parent, x, y, unit, lineColor = '#e6e8dd', safeColor = null) {
  const size = 16 * unit;
  const grid = frame(parent, 'pixel-grid', x, y, size, size);
  for (let i = 1; i < 16; i++) {
    box(grid, `gx${i}`, i * unit, 0, 0.75, size, lineColor);
    box(grid, `gy${i}`, 0, i * unit, size, 0.75, lineColor);
  }
  if (safeColor) {
    const m = unit, s = 14 * unit;
    box(grid, 'safe-t', m, m, s, 1, safeColor);
    box(grid, 'safe-b', m, m + s - 1, s, 1, safeColor);
    box(grid, 'safe-l', m, m, 1, s, safeColor);
    box(grid, 'safe-r', m + s - 1, m, 1, s, safeColor);
  }
  return grid;
}

function drawSafeFrame(parent, x, y, unit, safeColor = '#365e4a44') {
  const size = 16 * unit;
  const grid = frame(parent, 'safe-frame', x, y, size, size);
  const m = unit, s = 14 * unit;
  box(grid, 'st', m, m, s, 0.75, safeColor);
  box(grid, 'sb', m, m + s - 0.75, s, 0.75, safeColor);
  box(grid, 'sl', m, m, 0.75, s, safeColor);
  box(grid, 'sr', m + s - 0.75, m, 0.75, s, safeColor);
  // Subtle center crosshair
  box(grid, 'cx', 8 * unit, m, 0.5, s, '#d8ddd0');
  box(grid, 'cy', m, 8 * unit, s, 0.5, '#d8ddd0');
  return grid;
}

function pill(parent, label, x, y, bg, fg, w, h = 28, fontSize = 10.5) {
  const p = frame(parent, `pill:${label}`, x, y, w, h, bg, h / 2);
  const t = mono(p, label, 0, Math.round((h - fontSize) / 2) - 1, fontSize, fg, true);
  Object.assign(t, { width: w, height: fontSize + 4, textGrowth: 'fixed-width', textAlign: 'center' });
  return p;
}

function sourceBadge(parent, source, x, y) {
  const styles = {
    '共用': { label: 'Shared', bg: C.greenSoft, fg: C.green, w: 43 },
    'iOS': { bg: C.skySoft, fg: C.sky, w: 34 },
    'Web': { bg: C.amberSoft, fg: C.amber, w: 38 },
    '新增': { label: 'New', bg: C.purpleSoft, fg: C.purple, w: 38 },
  };
  const st = styles[source] ?? { bg: C.cardSoft, fg: C.muted, w: 38 };
  const p = frame(parent, `src:${st.label ?? source}`, x, y, st.w, 18, st.bg, 9);
  const t = text(p, st.label ?? source, 0, 2.5, 10, st.fg, true);
  Object.assign(t, { width: st.w, height: 14, textGrowth: 'fixed-width', textAlign: 'center' });
  return p;
}

// Dual-Style Side-by-Side Comparison Card (304 x 162)
function drawDualCard(parent, icon, x, y, w = 304, h = 162) {
  box(parent, `border:${icon.name}`, x - 1, y - 1, w + 2, h + 2, C.line, 13);
  const card = frame(parent, `card:${icon.name}`, x, y, w, h, C.card, 12);

  // Left well: Pixel 4x (64px inside 76x76 well)
  const wellS = 76;
  box(card, 'wb-p', 13, 13, wellS + 2, wellS + 2, '#e3e6db', 9);
  const wellP = frame(card, 'well-pixel', 14, 14, wellS, wellS, C.paper, 8);
  drawPixelGrid(wellP, 6, 6, 4, '#e6e8dd');
  drawPixelIcon(wellP, icon, 6, 6, 4, C.ink);
  mono(card, 'PIXEL', 34, 94, 8.5, '#8b9990', true);

  // Middle well: Smooth 4x (64px inside 76x76 well)
  const sx = 100;
  box(card, 'wb-s', sx - 1, 13, wellS + 2, wellS + 2, '#d1dfd6', 9);
  const wellSBox = frame(card, 'well-smooth', sx, 14, wellS, wellS, C.paper, 8);
  drawSafeFrame(wellSBox, 6, 6, 4, '#365e4a33');
  drawSmoothIcon(wellSBox, icon, 6, 6, 4, C.green);
  mono(card, 'SMOOTH', sx + 17, 94, 8.5, C.green, true);

  // Right column: 16px 1x Light & Dark comparison (Pixel top, Smooth bottom)
  const rx = 188;
  // Light 1x chip (both icons)
  const lChip = frame(card, 'l1x', rx, 14, 102, 34, C.paper, 8);
  drawPixelIcon(lChip, icon, 14, 9, 1, C.ink);
  box(lChip, 'ldiv', 50, 9, 1, 16, '#dce0d4');
  drawSmoothIcon(lChip, icon, 72, 9, 1, C.green);

  // Dark 1x chip (both icons)
  const dChip = frame(card, 'd1x', rx, 54, 102, 34, C.board, 8);
  drawPixelIcon(dChip, icon, 14, 9, 1, C.cream);
  box(dChip, 'ddiv', 50, 9, 1, 16, '#304940');
  drawSmoothIcon(dChip, icon, 72, 9, 1, C.mint);

  text(card, '16px at 1×', rx + 18, 92, 9.5, '#8b9990');

  // Bottom divider & metadata
  box(card, 'cdiv', 14, 112, w - 28, 1, '#eceee4');
  mono(card, icon.name, 14, 120, 12.5, C.ink, true);
  text(card, icon.group, 14, 139, 11.5, C.muted);
  if (icon.source !== '新增' || !originalNames.includes(icon.name)) {
    sourceBadge(card, icon.source, w - 52, 126);
  }
}

// =========================================================================
// BUILD SINGLE-SHEET OPENPENCIL DOCUMENT
// =========================================================================
const W = 2000;
const M = 48;
const CW = W - M * 2;

const doc = { version: '2.8', children: [] };
const sheetTitle = 'Pixel Me Icon 1.3.6 · Pixel and Smooth';
const sheet = frame(doc, sheetTitle, 0, 0, W, 3200, C.paper);

// ----- HEADER -----
mono(sheet, 'PIXEL ME ICON SYSTEM   /   16×16   ·   iOS / ANDROID / ICONIFY', M, 36, 11.5, C.green, true);
text(sheet, sheetTitle, M, 58, 34, C.ink, true);
text(sheet, `${iconMap.size} icons in two styles share a 16×16 grid and a 14×14 safe area.`, M, 108, 14, C.muted);

const mark = iconMap.get('pixel-me');
const brand = frame(sheet, 'Website identity', 760, 32, 520, 96, C.card, 12);
drawPixelIcon(brand, mark, 16, 16, 4, C.ink);
drawSmoothIcon(brand, mark, 96, 16, 4, C.green);
box(brand, 'Tab background', 192, 20, 16, 16, '#253c35', 3);
drawPixelIcon(brand, mark, 192, 20, 1, C.cream);
text(brand, 'Pixel Me Icon', 218, 19, 13, C.ink);
box(brand, 'Header background', 192, 49, 30, 30, C.ink, 7);
drawPixelIcon(brand, mark, 199, 56, 1, C.paper);
text(brand, 'Pixel Me Icon', 232, 52, 18, C.ink, true);

const stats = [
  ['GRID 16×16', C.ink, C.white, 100],
  ['SAFE 14×14', C.greenSoft, C.green, 98],
  [`${iconMap.size} × 2 ICONS`, C.card, C.ink, 108],
  ['STROKE 1.5PX', C.board, C.mint, 112],
];
let pillX = W - M - stats.reduce((a, s) => a + s[3] + 10, -10);
for (const [label, bg, fg, pw] of stats) {
  pill(sheet, label, pillX, 64, bg, fg, pw, 28, 10.5);
  pillX += pw + 10;
}
box(sheet, 'header-rule', M, 148, CW, 1, C.line);

// ----- SECTION 01: DUAL-STYLE DESIGN SPEC -----
let y = 170;
mono(sheet, '01   /   DUAL-STYLE SPECIFICATION  (PIXEL 1PX/2PX  ×  SMOOTH 1.5PX ROUND)', M, y, 11.5, C.green, true);
text(sheet, 'Grid, geometry and color', M, y + 18, 22, C.ink, true);
y += 56;

const specGap = 20;
const specW = (CW - specGap * 3) / 4;
const specH = 206;

// Spec 1: 16x16 grid + 14x14 safe area alignment
{
  const cx = M;
  box(sheet, 's1-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '1 · Safe area', cx, y, specW, specH, C.card, 12);
  text(c, 'One grid for both styles', 18, 18, 15, C.ink, true);
  mono(c, 'LIVE AREA: 14×14 (1PX PAD)', 18, 41, 9.5, C.green, true);

  const wp = frame(c, 'sp-pixel', 18, 62, 104, 104, C.paper, 8);
  drawPixelGrid(wp, 12, 12, 5, '#e2e6da', '#365e4a77');
  drawPixelIcon(wp, iconMap.get('globe'), 12, 12, 5, C.ink);

  const ws = frame(c, 'sp-smooth', 132, 62, 104, 104, C.paper, 8);
  drawSafeFrame(ws, 12, 12, 5, '#365e4a77');
  drawSmoothIcon(ws, iconMap.get('globe'), 12, 12, 5, C.green);

  text(c, 'Stroke boundaries', 248, 70, 12, C.ink, true);
  text(c, 'The entire stroke fits inside', 248, 92, 11.5, C.muted);
  text(c, 'the 14×14 safe area.', 248, 111, 11.5, C.muted);
  text(c, 'Switching styles preserves', 248, 130, 11.5, C.muted);
  text(c, 'the outer margin.', 248, 149, 11.5, C.muted);
  text(c, '1.5px rounded strokes with solid dots for small details', 18, 176, 11, C.muted);
}

// Spec 2: Shared Geometric DNA
{
  const cx = M + (specW + specGap) * 1;
  box(sheet, 's2-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '2 · Geometry', cx, y, specW, specH, C.card, 12);
  text(c, 'Shared outlines', 18, 18, 15, C.ink, true);
  mono(c, 'GEOMETRY (SMOOTH)', 18, 41, 9.5, C.green, true);

  const pairs = [
    ['clock', 'globe', 'Circle radius of 6.25'],
    ['monitor', 'screensaver', 'Rounded display frame'],
  ];
  pairs.forEach(([a, b, cap], idx) => {
    const px = 18 + idx * 178;
    const wBox = frame(c, `pair-${idx}`, px, 64, 166, 94, C.paper, 8);
    drawSmoothIcon(wBox, iconMap.get(a), 14, 15, 4, C.ink);
    drawSmoothIcon(wBox, iconMap.get(b), 88, 15, 4, C.green);
    text(c, cap, px + 4, 170, 11.5, C.muted);
  });
}

// Spec 3: Monochrome Adaptive Coloring
{
  const cx = M + (specW + specGap) * 2;
  box(sheet, 's3-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '3 · Color', cx, y, specW, specH, C.card, 12);
  text(c, 'Monochrome tinting', 18, 18, 15, C.ink, true);
  mono(c, 'CURRENTCOLOR / .FOREGROUNDSTYLE', 18, 41, 9.5, C.green, true);

  const demos = [
    { bg: C.paper, fg: C.green, name: 'Pine' },
    { bg: C.paper, fg: C.ink, name: 'Ink' },
    { bg: C.board, fg: C.mint, name: 'Mint' },
    { bg: '#253c35', fg: C.cream, name: 'Cream' },
  ];
  demos.forEach((d, i) => {
    const dx = 18 + i * 88;
    const chip = frame(c, `md-${i}`, dx, 66, 78, 78, d.bg, 9);
    drawSmoothIcon(chip, iconMap.get('sun'), 15, 15, 3, d.fg);
    text(c, d.name, dx + 14, 152, 11, C.muted);
  });
  text(c, 'Use CSS color, SwiftUI foregroundStyle or Android tint.', 18, 176, 11, C.muted);
}

// Spec 4: Pixel vs Smooth Multi-scale comparison
{
  const cx = M + (specW + specGap) * 3;
  box(sheet, 's4-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '4 · Scale', cx, y, specW, specH, C.card, 12);
  text(c, 'Rendering at different sizes', 18, 18, 15, C.ink, true);
  mono(c, 'CRISP PIXEL  VS  SMOOTH VECTOR', 18, 41, 9.5, C.green, true);

  const stage = frame(c, 'gear-scales', 18, 66, specW - 36, 86, C.board, 9);
  drawPixelIcon(stage, iconMap.get('settings'), 20, 26, 1, C.cream);
  drawSmoothIcon(stage, iconMap.get('settings'), 46, 26, 1, C.mint);
  mono(stage, '16px', 28, 62, 9, C.mint);

  drawPixelIcon(stage, iconMap.get('settings'), 96, 18, 2, C.cream);
  drawSmoothIcon(stage, iconMap.get('settings'), 138, 18, 2, C.mint);
  mono(stage, '32px', 122, 62, 9, C.mint);

  drawPixelIcon(stage, iconMap.get('settings'), 204, 10, 3, C.cream);
  drawSmoothIcon(stage, iconMap.get('settings'), 266, 10, 3, C.mint);
  mono(stage, '48px', 246, 65, 9, C.mint);

  text(c, 'Use multiples of 16 physical pixels for sharp Pixel edges.', 18, 170, 11, C.muted);
}

y += specH + 38;

// ----- SECTION 02: ALL ICONS SIDE-BY-SIDE MATRIX -----
mono(sheet, `02   /   COMPLETE ${iconMap.size}-ICON SIDE-BY-SIDE CATALOG  (PIXEL  ×  SMOOTH 1:1)`, M, y, 11.5, C.green, true);
text(sheet, `New in 1.3.6 · Christmas and winter holiday · ${christmas.length} icons`, M, y + 18, 22, C.ink, true);

sourceBadge(sheet, '共用', W - M - 276, y + 22);
text(sheet, 'iOS+Web', W - M - 222, y + 23, 11, C.muted);
sourceBadge(sheet, 'iOS', W - M - 162, y + 22);
sourceBadge(sheet, 'Web', W - M - 118, y + 22);
sourceBadge(sheet, '新增', W - M - 70, y + 22);
y += 58;

const cols = 6;
const colGap = 16;
const colW = (CW - colGap * (cols - 1)) / cols;
const cardH = 162;
const rowGap = 16;

function drawCatalog(names, parent = sheet, top = y) {
  names.forEach((name, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    drawDualCard(parent, iconMap.get(name), M + col * (colW + colGap), top + row * (cardH + rowGap), colW, cardH);
  });
  y += Math.ceil(names.length / cols) * (cardH + rowGap) - rowGap + 38;
}
const christmasH = Math.ceil(christmas.length / cols) * (cardH + rowGap) - rowGap;
const christmasBoard = frame(sheet, '1.3.6 · Christmas and winter holiday', 0, y - 2, W, christmasH + 4, C.paper);
drawCatalog(christmas, christmasBoard, 2);
text(sheet, `New in 1.3.5 · Travel and transport · ${travel.length} icons`, M, y, 22, C.ink, true);
y += 40;
const travelH = Math.ceil(travel.length / cols) * (cardH + rowGap) - rowGap;
const travelBoard = frame(sheet, '1.3.5 · Travel and transport', 0, y - 2, W, travelH + 4, C.paper);
drawCatalog(travel, travelBoard, 2);
text(sheet, `New in 1.3.4 · Weather and lifestyle · ${weatherAndLifestyle.length} icons`, M, y, 22, C.ink, true);
y += 40;
const weatherAndLifestyleH = Math.ceil(weatherAndLifestyle.length / cols) * (cardH + rowGap) - rowGap;
const weatherAndLifestyleBoard = frame(sheet, '1.3.4 · Weather and lifestyle', 0, y - 2, W, weatherAndLifestyleH + 4, C.paper);
drawCatalog(weatherAndLifestyle, weatherAndLifestyleBoard, 2);
text(sheet, `New in 1.3.3 · Interface and lifestyle · ${interfaceAndLifestyle.length} icons`, M, y, 22, C.ink, true);
y += 40;
drawCatalog(interfaceAndLifestyle);
text(sheet, `New in 1.3.2 · AI brands · ${aiBrands.length} icons`, M, y, 22, C.ink, true);
y += 40;
drawCatalog(aiBrands);
text(sheet, `New in 1.3.1 · Weather · ${weather.length} icons`, M, y, 22, C.ink, true);
y += 42;
const weatherH = Math.ceil(weather.length / cols) * (cardH + rowGap) - rowGap;
const weatherBoard = frame(sheet, '1.3.1 · Weather', 0, y - 2, W, weatherH + 4, C.paper);
drawCatalog(weather, weatherBoard, 2);
text(sheet, `New in 1.3.0 · ${additions.length} icons`, M, y, 22, C.ink, true);
y += 42;
drawCatalog(additions);
text(sheet, `Original collection · ${originalNames.length} icons`, M, y, 22, C.ink, true);
y += 42;
drawCatalog(originalNames);

// ----- SECTION 03: DARK SHOWCASE — SMOOTH FAMILY WALL + 1X STRIPS -----
const wallW = CW - 64;
const wallCols = Math.floor(wallW / 96);
const wallRows = Math.ceil(iconMap.size / wallCols);
const wall2xH = 20 + wallRows * 68 + 8;
const stripCols = Math.floor((wallW - 118) / 24);
const stripRows = Math.ceil(iconMap.size / stripCols);
const pairHeight = 76;
const darkH = 86 + wall2xH + 14 + stripRows * pairHeight + 20;
const darkBoard = frame(sheet, 'Dark theme overview', M, y, CW, darkH, C.board, 18);
mono(darkBoard, `03   /   UNIFIED ${iconMap.size}-ICON SMOOTH FAMILY WALL  (32PX 2× & 16PX 1× COMPARISON)`, 32, 24, 11.5, C.mint, true);
text(darkBoard, `Smooth icons on a dark surface`, 32, 44, 22, C.white, true);
text(darkBoard, 'Compare stroke weight, curves and alignment at 32px. The rows below show both styles at 16px.', 416, 51, 12.5, '#8fb09f');

const cellW = Math.floor(wallW / wallCols);
const wall2x = frame(darkBoard, 'family-wall-smooth-2x', 32, 86, wallW, wall2xH, C.boardWell, 12);
orderedNames.forEach((name, idx) => {
  const col = idx % wallCols;
  const row = Math.floor(idx / wallCols);
  const cx = Math.round(col * cellW + (cellW - 32) / 2);
  const cy = 20 + row * 68;
  drawSmoothIcon(wall2x, iconMap.get(name), cx, cy, 2, C.cream);
  const lbl = mono(wall2x, name, col * cellW + 2, cy + 38, Math.min(8, (cellW - 8) / (name.length * 0.62)), '#7da190');
  Object.assign(lbl, { width: cellW - 4, height: 12, textGrowth: 'fixed-width', textAlign: 'center' });
});

// Keep corresponding 1× samples aligned as the library grows.
const stripY = 86 + wall2xH + 14;
const step1x = (wallW - 118) / stripCols;
for (let row = 0; row < stripRows; row++) {
  const top = stripY + row * pairHeight;
  const smooth = frame(darkBoard, 'smooth-1x', 32, top, wallW, 32, C.boardCard, 8);
  const pixel = frame(darkBoard, 'pixel-1x', 32, top + 33, wallW, 32, C.boardWell, 8);
  mono(smooth, 'SMOOTH 1×', 16, 10, 10, C.mint, true);
  mono(pixel, 'PIXEL  1×', 16, 10, 10, C.cream, true);
  orderedNames.slice(row * stripCols, (row + 1) * stripCols).forEach((name, i) => {
    const ix = Math.round(104 + i * step1x + (step1x - 16) / 2);
    drawSmoothIcon(smooth, iconMap.get(name), ix, 8, 1, C.mint);
    drawPixelIcon(pixel, iconMap.get(name), ix, 8, 1, C.cream);
  });
}

y += darkH + 38;

// ----- SECTION 04: REAL-WORLD 1:1 CONTEXT (IOS & WEB) -----
mono(sheet, '04   /   REAL-WORLD 1:1 CONTEXT  (IOS & WEB — SMOOTH VS PIXEL)', M, y, 11.5, C.green, true);
text(sheet, 'Icons in context', M, y + 18, 22, C.ink, true);
y += 56;

const ctxH = 442;
const leftW = 860;
const rightW = CW - leftW - 24;

// Left Panel: iOS Settings (Light Smooth + Dark Smooth) + Home Button Pixel vs Smooth
{
  box(sheet, 'ios-b', M - 1, y - 1, leftW + 2, ctxH + 2, C.line, 15);
  const panel = frame(sheet, 'iOS · Smooth', M, y, leftW, ctxH, C.card, 14);
  text(panel, 'iOS · Settings at 16pt', 22, 18, 14.5, C.ink, true);
  mono(panel, 'SwiftUI · PixelMeIcon(.scene, size: 16, style: .smooth)', 22, 40, 10, C.green, true);

  const rows = [
    ['scene', 'Scene', 'Tide City', 'chevron-right'],
    ['paw', 'Pet', 'Tabby', 'chevron-right'],
    ['sun', 'Local time', 'Enabled', 'check'],
    ['hours-24', '24-hour clock', 'On', 'check'],
    ['mountain', 'Elevation', '1,240m', 'chevron-right'],
    ['coins', 'Currency', 'CNY / USD', 'chevron-right'],
    ['screensaver', 'Screensaver', '5 minutes', 'chevron-right'],
    ['email', 'Feedback', '', null],
  ];

  // Light iOS list (Smooth)
  const lList = frame(panel, 'ios-list-light', 22, 68, 304, 348, '#f2f2f7', 12);
  const lCard = frame(lList, 'ios-group-light', 12, 12, 280, 324, '#ffffff', 10);
  rows.forEach(([ic, title, val, trail], idx) => {
    const ry = idx * 40.5;
    if (idx > 0) box(lCard, `ldiv-${idx}`, 42, ry, 238, 0.75, '#e5e5ea');
    drawSmoothIcon(lCard, iconMap.get(ic), 14, ry + 12, 1, C.green);
    text(lCard, title, 40, ry + 11, 13, '#1c1c1e');
    const vt = text(lCard, val, 174, ry + 12, 12, '#8e8e93');
    Object.assign(vt, { width: 74, height: 16, textGrowth: 'fixed-width', textAlign: 'right' });
    if (trail) drawSmoothIcon(lCard, iconMap.get(trail), 254, ry + 12, 1, trail === 'check' ? C.green : '#c7c7cc');
  });

  // Dark iOS list (Smooth)
  const dList = frame(panel, 'ios-list-dark', 342, 68, 304, 348, '#141718', 12);
  const dCard = frame(dList, 'ios-group-dark', 12, 12, 280, 324, '#1f2426', 10);
  rows.forEach(([ic, title, val, trail], idx) => {
    const ry = idx * 40.5;
    if (idx > 0) box(dCard, `ddiv-${idx}`, 42, ry, 238, 0.75, '#2f373a');
    drawSmoothIcon(dCard, iconMap.get(ic), 14, ry + 12, 1, C.mint);
    text(dCard, title, 40, ry + 11, 13, '#eff3f0');
    const vt = text(dCard, val, 174, ry + 12, 12, '#8e9c96');
    Object.assign(vt, { width: 74, height: 16, textGrowth: 'fixed-width', textAlign: 'right' });
    if (trail) drawSmoothIcon(dCard, iconMap.get(trail), 254, ry + 12, 1, trail === 'check' ? C.mint : '#5e6b66');
  });

  // Home 44x44 Settings Button (Pixel vs Smooth) + Nav controls
  const bc = frame(panel, 'ios-home-controls', 664, 68, 174, 348, C.paper, 12);
  text(bc, 'Settings button', 16, 18, 12.5, C.ink, true);
  mono(bc, 'PIXEL  ×  SMOOTH', 16, 38, 9.5, C.muted);

  const gp44 = frame(bc, 'gp44', 24, 68, 54, 54, '#253c35', 10);
  drawPixelIcon(gp44, iconMap.get('settings'), 11, 11, 2, C.cream);
  mono(bc, 'PIXEL', 33, 128, 8.5, C.muted, true);

  const gs44 = frame(bc, 'gs44', 96, 68, 54, 54, '#253c35', 10);
  drawSmoothIcon(gs44, iconMap.get('settings'), 11, 11, 2, C.mint);
  mono(bc, 'SMOOTH', 102, 128, 8.5, C.green, true);

  box(bc, 'bdiv1', 16, 158, 142, 1, C.line);
  text(bc, 'Toolbar (Smooth)', 16, 172, 11.5, C.ink, true);
  const nb1 = frame(bc, 'nav-row-1', 16, 200, 142, 32);
  [
    ['search', C.card, C.ink],
    ['swap', C.card, C.green],
    ['refresh', C.card, C.ink],
    ['chart-line', C.board, C.mint],
  ].forEach(([ic, bg, fg], i) => {
    const b = frame(nb1, `nb1-${i}`, i * 36, 0, 32, 32, bg, 7);
    drawSmoothIcon(b, iconMap.get(ic), 8, 8, 1, fg);
  });

  box(bc, 'bdiv2', 16, 250, 142, 1, C.line);
  text(bc, 'Navigation (Smooth)', 16, 264, 11.5, C.ink, true);
  const nb2 = frame(bc, 'nav-row-2', 16, 292, 142, 32);
  [
    ['chevron-left', C.card, C.ink],
    ['close', C.card, C.ink],
    ['heart', C.card, C.coral],
    ['chevron-right', C.board, C.mint],
  ].forEach(([ic, bg, fg], i) => {
    const b = frame(nb2, `nb2-${i}`, i * 36, 0, 32, 32, bg, 7);
    drawSmoothIcon(b, iconMap.get(ic), 8, 8, 1, fg);
  });
}

// Right Panel: Web Topbar (Light & Dark Smooth) + Multi-Size Smoothness Strip
{
  const rx = M + leftW + 24;
  box(sheet, 'web-b', rx - 1, y - 1, rightW + 2, ctxH + 2, C.line, 15);
  const panel = frame(sheet, 'Iconify · Smooth', rx, y, rightW, ctxH, C.card, 14);
  text(panel, 'Iconify · Toolbar and icon sizes', 22, 18, 14.5, C.ink, true);
  mono(panel, 'Iconify · pixel-me-icon-smooth:sun     /     Tailwind CSS · icon-[pixel-me-icon-smooth--sun]', 22, 40, 10, C.green, true);

  const barW = rightW - 44;
  // Light topbar
  const lbar = frame(panel, 'w-light', 22, 64, barW, 44, C.paper, 9);
  mono(lbar, 'LIGHT', 14, 15, 10, C.muted, true);
  mono(lbar, 'PIXEL CLOCK', 66, 14, 12, C.ink, true);
  const lseg = frame(lbar, 'lseg', barW - 246, 8, 106, 28, '#e7eadf', 7);
  box(lseg, 'lap', 3, 3, 30, 22, C.card, 5);
  drawSmoothIcon(lseg, iconMap.get('sun'), 10, 6, 1, C.green);
  drawSmoothIcon(lseg, iconMap.get('moon'), 44, 6, 1, '#7b8c82');
  drawSmoothIcon(lseg, iconMap.get('monitor'), 78, 6, 1, '#7b8c82');
  const llang = frame(lbar, 'llang', barW - 128, 8, 116, 28, C.card, 7);
  drawSmoothIcon(llang, iconMap.get('globe'), 10, 6, 1, C.green);
  text(llang, 'English', 32, 6, 12, C.ink);
  drawSmoothIcon(llang, iconMap.get('chevron-down'), 92, 6, 1, '#7b8c82');

  // Dark topbar
  const dbar = frame(panel, 'w-dark', 22, 118, barW, 44, C.board, 9);
  mono(dbar, 'DARK', 14, 15, 10, C.mint, true);
  mono(dbar, 'PIXEL CLOCK', 66, 14, 12, C.white, true);
  const dseg = frame(dbar, 'dseg', barW - 246, 8, 106, 28, '#14221d', 7);
  box(dseg, 'dap', 37, 3, 30, 22, '#273e35', 5);
  drawSmoothIcon(dseg, iconMap.get('sun'), 10, 6, 1, '#6b877a');
  drawSmoothIcon(dseg, iconMap.get('moon'), 44, 6, 1, C.mint);
  drawSmoothIcon(dseg, iconMap.get('monitor'), 78, 6, 1, '#6b877a');
  const dlang = frame(dbar, 'dlang', barW - 128, 8, 116, 28, '#273e35', 7);
  drawSmoothIcon(dlang, iconMap.get('globe'), 10, 6, 1, C.mint);
  text(dlang, 'English', 32, 6, 12, C.white);
  drawSmoothIcon(dlang, iconMap.get('chevron-down'), 92, 6, 1, '#7b998b');

  // Multi-size smoothness rows (16px / 24px / 32px / 48px)
  box(panel, 'wdiv', 22, 178, barW, 1, C.line);
  text(panel, 'Smooth at 16px, 24px, 32px and 48px', 22, 188, 13, C.ink, true);

  const sample = ['sun', 'moon', 'globe', 'paw', 'calendar', 'settings', 'heart', 'coins', 'home', 'timer', 'wifi-off', 'fingerprint'];
  const tiers = [
    { u: 1, label: '16px · 1×', bg: C.paper, fg: C.green, h: 36 },
    { u: 1.5, label: '24px · 1.5×', bg: C.paper, fg: C.ink, h: 40 },
    { u: 2, label: '32px · 2×', bg: C.paper, fg: C.green, h: 46 },
    { u: 3, label: '48px · 3×', bg: C.board, fg: C.cream, h: 60 },
  ];
  let ty = 212;
  for (const t of tiers) {
    const strip = frame(panel, `t-${t.u}x`, 22, ty, barW, t.h, t.bg, 9);
    mono(strip, t.label, 12, Math.round((t.h - 12) / 2), 9.5, t.bg === C.board ? C.mint : C.muted, true);
    const sz = 16 * t.u;
    const step = (barW - 110) / sample.length;
    sample.forEach((n, i) => {
      const ix = Math.round(100 + i * step + (step - sz) / 2);
      const iy = Math.round((t.h - sz) / 2);
      drawSmoothIcon(strip, iconMap.get(n), ix, iy, t.u, t.fg);
    });
    ty += t.h + 8;
  }
}

y += ctxH + 44;
sheet.height = y;

mkdirSync('Design', { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'pixel-me-icon-'));
try {
  const penFile = join(work, 'Pixel-Me-Icons.pen');
  writeFileSync(penFile, JSON.stringify(doc));

  runOpenPencil(['convert', penFile, '-o', 'Design/Pixel-Me-Icons.fig']);
  // Keep the 16px comparison rows at native resolution on large sheets.
  const scale = W * sheet.height * 4 > 28_000_000 ? '1' : '2';
  runOpenPencil(['export', 'Design/Pixel-Me-Icons.fig', '-s', scale, '-o', 'Design/Pixel-Me-Icons.png'], { withFonts: true });
} finally {
  rmSync(work, { recursive: true, force: true });
}

console.log(`Done! Exported Design/Pixel-Me-Icons.fig and Design/Pixel-Me-Icons.png (${W}x${sheet.height}).`);
