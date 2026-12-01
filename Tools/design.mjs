import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function runOpenPencil(args, { withFonts = false } = {}) {
  const candidates = [
    process.env.OPENPENCIL_CLI,
    './node_modules/@open-pencil/cli/bin/openpencil.js',
  ].filter(Boolean);

  const fontLoader = pathToFileURL(resolve('Tools/local-fonts.mjs')).href;
  const nodeFlags = withFonts ? ['--import', fontLoader] : [];

  for (const script of candidates) {
    if (existsSync(script)) {
      execFileSync(process.execPath, [...nodeFlags, script, ...args], {
        stdio: 'inherit',
        env: { ...process.env, OPENPENCIL_CLI: script },
      });
      return;
    }
  }
  execFileSync('openpencil', args, { stdio: 'inherit' });
}

const orderedNames = [
  // Row 1: Navigation & Controls (6)
  'close', 'check', 'chevron-left', 'chevron-right', 'chevron-down', 'chevron-up',
  // Row 2: Link, Theme & System (6)
  'arrow-up-right', 'sun', 'moon', 'monitor', 'screensaver', 'settings',
  // Row 3: Scene, Pet & Time (6)
  'scene', 'paw', 'location', 'clock', 'hours-24', 'calendar',
  // Row 4: Format, Language & App (6)
  'date-format', 'globe', 'lightbulb', 'app-grid', 'license', 'heart',
  // Row 5: Contact & Altitude (5)
  'email', 'mountain', 'barometer', 'ruler', 'altitude',
];

const iconMap = new Map(
  orderedNames.map(name => [name, JSON.parse(readFileSync(join('icons', `${name}.json`), 'utf8'))])
);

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

function mergeRects(pixels) {
  const rows = pixels.length;
  const cols = pixels[0].length;
  const rects = [];
  let prev = new Map();

  for (let y = 0; y < rows; y++) {
    const curr = new Map();
    const row = pixels[y];
    for (let x = 0; x < cols;) {
      if (row[x] !== '#') { x++; continue; }
      let end = x + 1;
      while (end < cols && row[end] === '#') end++;
      const key = `${x}:${end}`;
      let rect = prev.get(key);
      if (rect) rect[3]++;
      else {
        rect = [x, y, end - x, 1];
        rects.push(rect);
      }
      curr.set(key, rect);
      x = end;
    }
    prev = curr;
  }
  return rects;
}

function drawIcon(parent, icon, x, y, unit, color = C.green) {
  const g = frame(parent, `icon:${icon.name}`, x, y, 16 * unit, 16 * unit);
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

function pill(parent, label, x, y, bg, fg, w, h = 28, fontSize = 10.5) {
  const p = frame(parent, `pill:${label}`, x, y, w, h, bg, h / 2);
  const t = mono(p, label, 0, Math.round((h - fontSize) / 2) - 1, fontSize, fg, true);
  Object.assign(t, { width: w, height: fontSize + 4, textGrowth: 'fixed-width', textAlign: 'center' });
  return p;
}

function sourceBadge(parent, source, x, y) {
  const styles = {
    '共用': { bg: C.greenSoft, fg: C.green, w: 38 },
    'iOS': { bg: C.skySoft, fg: C.sky, w: 34 },
    'Web': { bg: C.amberSoft, fg: C.amber, w: 38 },
    '新增': { bg: '#ede6f5', fg: '#6b4f9c', w: 38 },
  };
  const st = styles[source] ?? { bg: C.cardSoft, fg: C.muted, w: 38 };
  const p = frame(parent, `src:${source}`, x, y, st.w, 18, st.bg, 9);
  const t = text(p, source, 0, 2.5, 10, st.fg, true);
  Object.assign(t, { width: st.w, height: 14, textGrowth: 'fixed-width', textAlign: 'center' });
  return p;
}

// Pure Monochrome Icon Card (250 x 154)
function drawMonoCard(parent, icon, x, y, w = 250, h = 154) {
  box(parent, `border:${icon.name}`, x - 1, y - 1, w + 2, h + 2, C.line, 13);
  const card = frame(parent, `card:${icon.name}`, x, y, w, h, C.card, 12);

  // Left: 4x zoomed preview (64x64 inside 80x80 paper well)
  const wellS = 80;
  box(card, 'wb', 13, 13, wellS + 2, wellS + 2, '#e3e6db', 9);
  const well = frame(card, 'well-4x', 14, 14, wellS, wellS, C.paper, 8);
  drawPixelGrid(well, 8, 8, 4, '#e6e8dd');
  drawIcon(well, icon, 8, 8, 4, C.ink);

  // Right top: Light 1x (16px) + Dark 1x (16px) + Dark 2x? Clean 3-chip preview:
  // Top row: Light 1x (36x36) + Dark 1x (36x36) + Light 2x (48x48)?
  // Card inner right width: x=108..236 -> 128px!
  const rx = 108;
  const light1x = frame(card, 'l1x', rx, 14, 38, 38, C.paper, 8);
  drawIcon(light1x, icon, 11, 11, 1, C.green);

  const dark1x = frame(card, 'd1x', rx + 44, 14, 38, 38, C.board, 8);
  drawIcon(dark1x, icon, 11, 11, 1, C.mint);

  const cream1x = frame(card, 'c1x', rx + 88, 14, 38, 38, '#253c35', 8);
  drawIcon(cream1x, icon, 11, 11, 1, C.cream);

  text(card, '16px 1× · 浅 / 深 / 暖', rx, 58, 10, '#8b9990');
  sourceBadge(card, icon.source, rx, 76);

  // Bottom divider & labels
  box(card, 'cdiv', 14, 104, w - 28, 1, '#eceee4');
  mono(card, icon.name, 14, 112, 12.5, C.ink, true);
  text(card, icon.label, 14, 131, 11.5, C.muted);
}

// =========================================================================
// BUILD V3 SINGLE-SHEET OPENPENCIL DOCUMENT (24 UNIFIED 16x16 MONOCHROME ICONS)
// =========================================================================
const W = 1680;
const M = 48;
const CW = W - M * 2; // 1584

const doc = { version: '2.8', children: [] };
const sheet = frame(doc, 'Pixel Icon 16×16 统一单色设计稿', 0, 0, W, 2400, C.paper);

// ----- HEADER -----
mono(sheet, 'PIXEL ICON SYSTEM   /   UNIFIED 16×16 MONOCHROME PIXEL GRID   ·   IOS & WEB', M, 36, 11.5, C.green, true);
text(sheet, '像素图标库 · 统一单色设计稿', M, 58, 34, C.ink, true);
text(sheet, `沿用 16×16 整数像素网格与 14×14 安全区 · 收纳 pixel-timer 与 pixel-me-website 全部 ${iconMap.size} 枚图标 · 纯单色自适应着色`, M, 108, 14, C.muted);

const stats = [
  ['GRID 16×16', C.ink, C.white, 100],
  ['SAFE 14×14', C.greenSoft, C.green, 98],
  [`${iconMap.size} ICONS`, C.card, C.ink, 88],
  ['PURE MONO', C.board, C.mint, 104],
];
let pillX = W - M - stats.reduce((a, s) => a + s[3] + 10, -10);
for (const [label, bg, fg, pw] of stats) {
  pill(sheet, label, pillX, 64, bg, fg, pw, 28, 10.5);
  pillX += pw + 10;
}
box(sheet, 'header-rule', M, 148, CW, 1, C.line);

// ----- SECTION 01: MONOCHROME DESIGN SPEC -----
let y = 170;
mono(sheet, '01   /   16×16 MONOCHROME GRID SPECIFICATION', M, y, 11.5, C.green, true);
text(sheet, '网格规范与单色着色体系', M, y + 18, 22, C.ink, true);
y += 56;

const specGap = 20;
const specW = (CW - specGap * 3) / 4; // 381
const specH = 202;

// Spec 1: 16x16 grid + 14x14 safe area
{
  const cx = M;
  box(sheet, 's1-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '规范1 · 16×16网格', cx, y, specW, specH, C.card, 12);
  const well = frame(c, 'grid-demo', 18, 18, 128, 128, C.paper, 8);
  drawPixelGrid(well, 8, 8, 7, '#e2e6da', '#365e4a77');
  drawIcon(well, iconMap.get('globe'), 8, 8, 7, C.green);
  text(c, '16×16 整数网格', 162, 22, 15, C.ink, true);
  mono(c, 'LIVE AREA: 14×14 (1PX PAD)', 162, 46, 9.5, C.green, true);
  text(c, '四周统一保留 1px 安全边距，', 162, 70, 12, C.muted);
  text(c, '原多色齿轮与爱心统一转制为', 162, 90, 12, C.muted);
  text(c, '高辨识度纯单色像素剪影，零', 162, 110, 12, C.muted);
  text(c, '杂色干扰。', 162, 130, 12, C.muted);
  text(c, '封闭线框 1px · 开放箭头纯净 2px 阶梯笔触', 18, 168, 11, C.muted);
}

// Spec 2: Shared Geometric DNA
{
  const cx = M + (specW + specGap) * 1;
  box(sheet, 's2-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '规范2 · 同源几何', cx, y, specW, specH, C.card, 12);
  text(c, '同源轮廓与光学平衡', 18, 18, 15, C.ink, true);
  mono(c, 'SHARED GEOMETRIC DNA', 18, 41, 9.5, C.green, true);

  const pairs = [
    ['clock', 'globe', '同源 14×14 圆环'],
    ['monitor', 'screensaver', '同源显示器外框'],
  ];
  pairs.forEach(([a, b, cap], idx) => {
    const px = 18 + idx * 178;
    const wBox = frame(c, `pair-${idx}`, px, 64, 166, 90, C.paper, 8);
    drawIcon(wBox, iconMap.get(a), 14, 13, 4, C.ink);
    drawIcon(wBox, iconMap.get(b), 88, 13, 4, C.green);
    text(c, cap, px + 4, 166, 11.5, C.muted);
  });
}

// Spec 3: Monochrome Adaptive Coloring
{
  const cx = M + (specW + specGap) * 2;
  box(sheet, 's3-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '规范3 · 单色着色', cx, y, specW, specH, C.card, 12);
  text(c, '纯单色自适应主题色', 18, 18, 15, C.ink, true);
  mono(c, 'CURRENTCOLOR / .FOREGROUND', 18, 41, 9.5, C.green, true);

  const demos = [
    { bg: C.paper, fg: C.green, name: '浅色松绿' },
    { bg: C.paper, fg: C.ink, name: '正文深墨' },
    { bg: C.board, fg: C.mint, name: '暗黑薄荷' },
    { bg: '#253c35', fg: C.cream, name: '暖奶油白' },
  ];
  demos.forEach((d, i) => {
    const dx = 18 + i * 88;
    const chip = frame(c, `md-${i}`, dx, 66, 78, 78, d.bg, 9);
    drawIcon(chip, iconMap.get('sun'), 15, 15, 3, d.fg);
    text(c, d.name, dx + 14, 152, 11, C.muted);
  });
  text(c, 'Web 继承 CSS color，iOS 继承 foregroundStyle', 18, 175, 11, C.muted);
}

// Spec 4: Integer Pixel Scaling & Path Merge
{
  const cx = M + (specW + specGap) * 3;
  box(sheet, 's4-b', cx - 1, y - 1, specW + 2, specH + 2, C.line, 13);
  const c = frame(sheet, '规范4 · 整数倍缩放', cx, y, specW, specH, C.card, 12);
  text(c, '整数倍锐利缩放与单路径合并', 18, 18, 15, C.ink, true);
  mono(c, 'CRISP EDGES · SINGLE MERGED PATH', 18, 41, 9.5, C.green, true);

  const stage = frame(c, 'gear-scales', 18, 66, specW - 36, 78, C.board, 9);
  drawIcon(stage, iconMap.get('settings'), 28, 31, 1, C.cream);
  mono(stage, '16px', 23, 56, 9, C.mint);
  drawIcon(stage, iconMap.get('settings'), 108, 17, 2, C.cream);
  mono(stage, '32px', 111, 56, 9, C.mint);
  drawIcon(stage, iconMap.get('settings'), 208, 7, 3, C.cream);
  mono(stage, '48px', 219, 59, 9, C.mint);
  text(stage, '原双色齿轮', 274, 24, 11, C.white, true);
  text(stage, '已转纯单色', 274, 42, 11, C.mint);

  text(c, '同色像素编译合并为单一矢量路径，杜绝缩放白缝', 18, 164, 11, C.muted);
}

y += specH + 38;

// ----- SECTION 02: ALL 24 MONOCHROME ICONS (6x4 MATRIX) -----
mono(sheet, `02   /   COMPLETE ${iconMap.size}-ICON MONOCHROME CATALOG  (UNIFIED 16×16)`, M, y, 11.5, C.green, true);
text(sheet, `全套 ${iconMap.size} 枚单色图标精审`, M, y + 18, 22, C.ink, true);

sourceBadge(sheet, '共用', W - M - 266, y + 22);
text(sheet, 'iOS+Web', W - M - 222, y + 23, 11, C.muted);
sourceBadge(sheet, 'iOS', W - M - 162, y + 22);
sourceBadge(sheet, 'Web', W - M - 118, y + 22);
sourceBadge(sheet, '新增', W - M - 70, y + 22);
y += 58;

const colW = 250, colGap = 16, cardH = 154, rowGap = 16;
orderedNames.forEach((name, idx) => {
  const col = idx % 6;
  const row = Math.floor(idx / 6);
  drawMonoCard(sheet, iconMap.get(name), M + col * (colW + colGap), y + row * (cardH + rowGap), colW, cardH);
});
y += Math.ceil(iconMap.size / 6) * (cardH + rowGap) - rowGap + 38;

// ----- SECTION 03: DARK SHOWCASE — 24-ICON UNIFIED FAMILY WALL (2x & 1x) -----
const darkH = 312;
const darkBoard = frame(sheet, '暗底单色家族总览墙', M, y, CW, darkH, C.board, 18);
mono(darkBoard, '03   /   UNIFIED MONOCHROME FAMILY WALL  (32PX 2× & 16PX 1×)', 32, 24, 11.5, C.mint, true);
text(darkBoard, `${iconMap.size} 枚单色图标家族一致性总览`, 32, 44, 22, C.white, true);
text(darkBoard, '全员同一基线排布，检验线宽、像素密度与光学体积的整体统一感', 366, 51, 12.5, '#8fb09f');

const wallW = CW - 64; // 1520
const wallColumns = Math.ceil(iconMap.size / 2);
const cellW = Math.floor(wallW / wallColumns);
const wall2x = frame(darkBoard, 'family-wall-2x', 32, 86, wallW, 146, C.boardWell, 12);
orderedNames.forEach((name, idx) => {
  const col = idx % wallColumns;
  const row = Math.floor(idx / wallColumns);
  const cx = Math.round(col * cellW + (cellW - 32) / 2);
  const cy = 18 + row * 65;
  drawIcon(wall2x, iconMap.get(name), cx, cy, 2, C.cream);
  const lbl = mono(wall2x, name, col * cellW + 4, cy + 37, 9, '#7da190');
  Object.assign(lbl, { width: cellW - 8, height: 12, textGrowth: 'fixed-width', textAlign: 'center' });
});

// Single-row 24-icon 16px (1x) real-size strip
const strip1x = frame(darkBoard, 'family-strip-1x', 32, 246, wallW, 44, C.boardCard, 10);
mono(strip1x, '16px · 1×', 16, 16, 10, C.mint, true);
const step1x = (wallW - 112) / iconMap.size;
orderedNames.forEach((name, i) => {
  const ix = Math.round(98 + i * step1x + (step1x - 16) / 2);
  drawIcon(strip1x, iconMap.get(name), ix, 14, 1, C.mint);
});

y += darkH + 38;

// ----- SECTION 04: REAL-WORLD 1:1 CONTEXT (IOS & WEB) -----
mono(sheet, '04   /   REAL-WORLD 1:1 CONTEXT  (IOS & WEB MONOCHROME)', M, y, 11.5, C.green, true);
text(sheet, 'iOS 与 Web 实寸落地预览（16px 单色）', M, y + 18, 22, C.ink, true);
y += 56;

const ctxH = 382;
const leftW = 860;
const rightW = CW - leftW - 24;

// Left Panel: iOS Settings (Light + Dark) + Floating Mono Settings Button
{
  box(sheet, 'ios-b', M - 1, y - 1, leftW + 2, ctxH + 2, C.line, 15);
  const panel = frame(sheet, 'iOS 实寸预览 · pixel-timer', M, y, leftW, ctxH, C.card, 14);
  text(panel, 'iOS · pixel-timer 设置页与首页按键实寸预览（16pt 纯单色）', 22, 18, 14.5, C.ink, true);
  mono(panel, 'SWIFTUI CANVAS · .FOREGROUNDSTYLE ADAPTIVE', 22, 40, 10, C.green, true);

  const rows = [
    ['scene', '场景', '汐轨城', 'chevron-right'],
    ['paw', '宠物', '橘白猫', 'chevron-right'],
    ['sun', '跟随本地时间', '已开启', 'check'],
    ['hours-24', '24 小时制', '开', 'check'],
    ['calendar', '显示日期', '开', 'check'],
    ['globe', '语言', '简体中文', 'chevron-right'],
    ['screensaver', '屏保', '5 分钟', 'chevron-right'],
    ['email', '联系&反馈', '', null],
  ];

  // Light iOS list
  const lList = frame(panel, 'ios-list-light', 22, 62, 304, 298, '#f2f2f7', 12);
  const lCard = frame(lList, 'ios-group-light', 12, 12, 280, 274, '#ffffff', 10);
  rows.forEach(([ic, title, val, trail], idx) => {
    const ry = idx * 34;
    if (idx > 0) box(lCard, `ldiv-${idx}`, 42, ry, 238, 0.75, '#e5e5ea');
    drawIcon(lCard, iconMap.get(ic), 14, ry + 9, 1, C.green);
    text(lCard, title, 40, ry + 8, 13, '#1c1c1e');
    const vt = text(lCard, val, 174, ry + 9, 12, '#8e8e93');
    Object.assign(vt, { width: 74, height: 16, textGrowth: 'fixed-width', textAlign: 'right' });
    if (trail) drawIcon(lCard, iconMap.get(trail), 254, ry + 9, 1, trail === 'check' ? C.green : '#c7c7cc');
  });

  // Dark iOS list
  const dList = frame(panel, 'ios-list-dark', 342, 62, 304, 298, '#141718', 12);
  const dCard = frame(dList, 'ios-group-dark', 12, 12, 280, 274, '#1f2426', 10);
  rows.forEach(([ic, title, val, trail], idx) => {
    const ry = idx * 34;
    if (idx > 0) box(dCard, `ddiv-${idx}`, 42, ry, 238, 0.75, '#2f373a');
    drawIcon(dCard, iconMap.get(ic), 14, ry + 9, 1, C.mint);
    text(dCard, title, 40, ry + 8, 13, '#eff3f0');
    const vt = text(dCard, val, 174, ry + 9, 12, '#8e9c96');
    Object.assign(vt, { width: 74, height: 16, textGrowth: 'fixed-width', textAlign: 'right' });
    if (trail) drawIcon(dCard, iconMap.get(trail), 254, ry + 9, 1, trail === 'check' ? C.mint : '#5e6b66');
  });

  // Home 44x44 Mono Settings Button + Nav controls
  const bc = frame(panel, 'ios-home-controls', 664, 62, 174, 298, C.paper, 12);
  text(bc, '首页设置键（单色）', 16, 16, 12.5, C.ink, true);
  mono(bc, '44×44 · #FFF1D3', 16, 36, 9.5, C.muted);
  const g44 = frame(bc, 'g44', 65, 62, 44, 44, '#253c35', 5);
  drawIcon(g44, iconMap.get('settings'), 6, 6, 2, C.cream);

  const g88 = frame(bc, 'g88', 43, 122, 88, 88, '#253c35', 10);
  drawIcon(g88, iconMap.get('settings'), 12, 12, 4, C.cream);

  box(bc, 'bdiv', 16, 226, 142, 1, C.line);
  text(bc, '导航 / 互动图标', 16, 238, 11.5, C.ink, true);
  const nb = frame(bc, 'nav-row', 16, 260, 142, 26);
  [
    ['chevron-left', C.card, C.ink],
    ['close', C.card, C.ink],
    ['heart', C.card, C.coral],
    ['chevron-right', C.board, C.mint],
  ].forEach(([ic, bg, fg], i) => {
    const b = frame(nb, `nb-${i}`, i * 36, 0, 30, 26, bg, 6);
    drawIcon(b, iconMap.get(ic), 7, 5, 1, fg);
  });
}

// Right Panel: Web Topbar (Light & Dark) + Multi-Size Crispness Strip
{
  const rx = M + leftW + 24;
  box(sheet, 'web-b', rx - 1, y - 1, rightW + 2, ctxH + 2, C.line, 15);
  const panel = frame(sheet, 'Web 实寸预览 · pixel-me-website', rx, y, rightW, ctxH, C.card, 14);
  text(panel, 'Web · pixel-me-website 顶栏实寸替换（16px）', 22, 18, 14.5, C.ink, true);
  mono(panel, 'ZERO-BUILD SVG / WEB COMPONENT · CURRENTCOLOR', 22, 40, 10, C.green, true);

  const barW = rightW - 44; // 656
  // Light topbar
  const lbar = frame(panel, 'w-light', 22, 64, barW, 44, C.paper, 9);
  mono(lbar, 'LIGHT', 14, 15, 10, C.muted, true);
  mono(lbar, 'PIXEL CLOCK', 66, 14, 12, C.ink, true);
  const lseg = frame(lbar, 'lseg', barW - 246, 8, 106, 28, '#e7eadf', 7);
  box(lseg, 'lap', 3, 3, 30, 22, C.card, 5);
  drawIcon(lseg, iconMap.get('sun'), 10, 6, 1, C.green);
  drawIcon(lseg, iconMap.get('moon'), 44, 6, 1, '#7b8c82');
  drawIcon(lseg, iconMap.get('monitor'), 78, 6, 1, '#7b8c82');
  const llang = frame(lbar, 'llang', barW - 128, 8, 116, 28, C.card, 7);
  drawIcon(llang, iconMap.get('globe'), 10, 6, 1, C.green);
  text(llang, '简体中文', 32, 6, 12, C.ink);
  drawIcon(llang, iconMap.get('chevron-down'), 92, 6, 1, '#7b8c82');

  // Dark topbar
  const dbar = frame(panel, 'w-dark', 22, 118, barW, 44, C.board, 9);
  mono(dbar, 'DARK', 14, 15, 10, C.mint, true);
  mono(dbar, 'PIXEL CLOCK', 66, 14, 12, C.white, true);
  const dseg = frame(dbar, 'dseg', barW - 246, 8, 106, 28, '#14221d', 7);
  box(dseg, 'dap', 37, 3, 30, 22, '#273e35', 5);
  drawIcon(dseg, iconMap.get('sun'), 10, 6, 1, '#6b877a');
  drawIcon(dseg, iconMap.get('moon'), 44, 6, 1, C.mint);
  drawIcon(dseg, iconMap.get('monitor'), 78, 6, 1, '#6b877a');
  const dlang = frame(dbar, 'dlang', barW - 128, 8, 116, 28, '#273e35', 7);
  drawIcon(dlang, iconMap.get('globe'), 10, 6, 1, C.mint);
  text(dlang, '简体中文', 32, 6, 12, C.white);
  drawIcon(dlang, iconMap.get('chevron-down'), 92, 6, 1, '#7b998b');

  // Multi-size crispness rows (16px / 32px / 48px)
  box(panel, 'wdiv', 22, 178, barW, 1, C.line);
  text(panel, '多倍率整数像素锐利度验证', 22, 188, 13, C.ink, true);

  const sample = ['sun', 'moon', 'globe', 'paw', 'calendar', 'settings', 'heart', 'screensaver'];
  const tiers = [
    { u: 1, label: '16px · 1×', bg: C.paper, fg: C.green, h: 42 },
    { u: 2, label: '32px · 2×', bg: C.paper, fg: C.ink, h: 52 },
    { u: 3, label: '48px · 3×', bg: C.board, fg: C.cream, h: 66 },
  ];
  let ty = 214;
  for (const t of tiers) {
    const strip = frame(panel, `t-${t.u}x`, 22, ty, barW, t.h, t.bg, 9);
    mono(strip, t.label, 14, Math.round((t.h - 12) / 2), 10, t.bg === C.board ? C.mint : C.muted, true);
    const sz = 16 * t.u;
    const step = (barW - 108) / sample.length;
    sample.forEach((n, i) => {
      const ix = Math.round(96 + i * step + (step - sz) / 2);
      const iy = Math.round((t.h - sz) / 2);
      drawIcon(strip, iconMap.get(n), ix, iy, t.u, t.fg);
    });
    ty += t.h + 10;
  }
}

y += ctxH + 44;
sheet.height = y;

mkdirSync('Design', { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'pixel-icon-'));
const penFile = join(work, 'Pixel-Icons.pen');
writeFileSync(penFile, JSON.stringify(doc));

runOpenPencil(['convert', penFile, '-o', 'Design/Pixel-Icons.fig']);
runOpenPencil(['export', 'Design/Pixel-Icons.fig', '-s', '2', '-o', 'Design/Pixel-Icons.png'], { withFonts: true });

console.log(`Done! Exported Design/Pixel-Icons.fig and Design/Pixel-Icons.png (${W}x${sheet.height}).`);
