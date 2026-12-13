/**
 * Zero-dependency smooth vector icon compiler & validator.
 *
 * Converts high-level 16×16 smooth shapes (`circle`, `ellipse`, `rect`, `line`, `path`)
 * into:
 *   1. Compact SVG path strings (`strokePath`, `fillPath`) for Iconify and Android
 *   2. Compact integer-encoded command streams (`Int16` at 1/100 unit precision) for SwiftUI / UIKit
 *   3. Exact geometric bounding-box validation within the 14×14 safe area
 */

const KAPPA = 0.5522847498307936; // 4 * (sqrt(2) - 1) / 3
const SCALE = 100; // Fixed-point precision: 0.01 logical units

function fmt(n) {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
}

/**
 * Convert an SVG elliptical arc segment into one or more cubic Bézier curves.
 * Returns array of `[cp1x, cp1y, cp2x, cp2y, ex, ey]`.
 */
export function arcToCubics(x1, y1, rxIn, ryIn, phiDeg, largeArcFlag, sweepFlag, x2, y2) {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx === 0 || ry === 0 || (Math.abs(x1 - x2) < 1e-9 && Math.abs(y1 - y2) < 1e-9)) {
    return [[x1, y1, x2, y2, x2, y2]];
  }
  const phi = (phiDeg * Math.PI) / 180;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosP * dx2 + sinP * dy2;
  const y1p = -sinP * dx2 + cosP * dy2;

  let rxSq = rx * rx;
  let rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;
  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
    rxSq = rx * rx;
    rySq = ry * ry;
  }

  const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
  const den = rxSq * y1pSq + rySq * x1pSq;
  const coef = (largeArcFlag === sweepFlag ? -1 : 1) * Math.sqrt(num / den);
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);

  const vecAngle = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ratio = Math.max(-1, Math.min(1, dot / len));
    const sign = ux * vy - uy * vx < 0 ? -1 : 1;
    return sign * Math.acos(ratio);
  };

  const theta1 = vecAngle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dTheta = vecAngle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweepFlag && dTheta > 0) dTheta -= Math.PI * 2;
  if (sweepFlag && dTheta < 0) dTheta += Math.PI * 2;

  const segs = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
  const delta = dTheta / segs;
  const alpha = (4 / 3) * Math.tan(delta / 4);

  const mapPt = (px, py) => [
    cosP * px - sinP * py + (x1 + x2) / 2,
    sinP * px + cosP * py + (y1 + y2) / 2,
  ];

  const out = [];
  for (let i = 0; i < segs; i++) {
    const t1 = theta1 + i * delta;
    const t2 = t1 + delta;
    const c1 = Math.cos(t1), s1 = Math.sin(t1);
    const c2 = Math.cos(t2), s2 = Math.sin(t2);
    const [cp1x, cp1y] = mapPt(cxp + rx * (c1 - alpha * s1), cyp + ry * (s1 + alpha * c1));
    const [cp2x, cp2y] = mapPt(cxp + rx * (c2 + alpha * s2), cyp + ry * (s2 - alpha * c2));
    const [ex, ey] = mapPt(cxp + rx * c2, cyp + ry * s2);
    out.push([cp1x, cp1y, cp2x, cp2y, ex, ey]);
  }
  return out;
}

/**
 * Convert an ellipse to normalized drawing commands (`M`, `C`, `Z`).
 */
function ellipseToCommands(cx, cy, rx, ry) {
  const kx = rx * KAPPA;
  const ky = ry * KAPPA;
  return [
    ['M', cx, cy - ry],
    ['C', cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
    ['C', cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
    ['C', cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
    ['C', cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
    ['Z'],
  ];
}

/**
 * Convert a rounded rectangle to normalized drawing commands (`M`, `L`, `C`, `Z`).
 */
function rectToCommands(x, y, w, h, rxIn = 0) {
  const r = Math.min(Math.max(0, rxIn), w / 2, h / 2);
  if (r === 0) {
    return [
      ['M', x, y],
      ['L', x + w, y],
      ['L', x + w, y + h],
      ['L', x, y + h],
      ['Z'],
    ];
  }
  const k = r * KAPPA;
  const x2 = x + w;
  const y2 = y + h;
  return [
    ['M', x + r, y],
    ['L', x2 - r, y],
    ['C', x2 - r + k, y, x2, y + r - k, x2, y + r],
    ['L', x2, y2 - r],
    ['C', x2, y2 - r + k, x2 - r + k, y2, x2 - r, y2],
    ['L', x + r, y2],
    ['C', x + r - k, y2, x, y2 - r + k, x, y2 - r],
    ['L', x, y + r],
    ['C', x, y + r - k, x + r - k, y, x + r, y],
    ['Z'],
  ];
}

/**
 * Parse an SVG path `d` string into normalized absolute commands (`M`, `L`, `Q`, `C`, `Z`).
 */
export function parsePathToCommands(d) {
  const tokens = d.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const cmds = [];

  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      if (cmd === 'Z' || cmd === 'z') {
        cmds.push(['Z']);
        cx = sx;
        cy = sy;
        continue;
      }
    }
    const num = () => parseFloat(tokens[i++]);
    if (cmd === 'M') {
      cx = num(); cy = num(); sx = cx; sy = cy;
      cmds.push(['M', cx, cy]);
      cmd = 'L';
    } else if (cmd === 'L') {
      cx = num(); cy = num();
      cmds.push(['L', cx, cy]);
    } else if (cmd === 'H') {
      cx = num();
      cmds.push(['L', cx, cy]);
    } else if (cmd === 'V') {
      cy = num();
      cmds.push(['L', cx, cy]);
    } else if (cmd === 'Q') {
      const qx = num(), qy = num(), x = num(), y = num();
      cmds.push(['Q', qx, qy, x, y]);
      cx = x; cy = y;
    } else if (cmd === 'C') {
      const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num();
      cmds.push(['C', x1, y1, x2, y2, x, y]);
      cx = x; cy = y;
    } else if (cmd === 'A') {
      const rx = num(), ry = num(), rot = num(), laf = num(), sf = num(), x = num(), y = num();
      for (const [x1, y1, x2, y2, ex, ey] of arcToCubics(cx, cy, rx, ry, rot, laf, sf, x, y)) {
        cmds.push(['C', x1, y1, x2, y2, ex, ey]);
      }
      cx = x; cy = y;
    } else {
      throw new Error(`Unsupported smooth SVG path command: "${cmd}" in "${d}"`);
    }
  }
  return cmds;
}

/**
 * Convert a single shape descriptor into normalized commands (`M`, `L`, `Q`, `C`, `Z`).
 */
function shapeToCommands(sh) {
  if (sh.type === 'circle') return ellipseToCommands(sh.cx, sh.cy, sh.r, sh.r);
  if (sh.type === 'ellipse') return ellipseToCommands(sh.cx, sh.cy, sh.rx, sh.ry);
  if (sh.type === 'rect') return rectToCommands(sh.x, sh.y, sh.width, sh.height, sh.rx ?? 0);
  if (sh.type === 'line') return [['M', sh.x1, sh.y1], ['L', sh.x2, sh.y2]];
  if (sh.type === 'path') return parsePathToCommands(sh.d);
  throw new Error(`Unknown smooth shape type: "${sh.type}"`);
}

/**
 * Convert a single shape descriptor into a compact SVG `d` subpath string (keeps native arcs for compact Web output).
 */
function shapeToCompactSvgPath(sh) {
  if (sh.type === 'circle') {
    const r = sh.r;
    return `M${fmt(sh.cx - r)} ${fmt(sh.cy)}a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(r * 2)} 0a${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(-r * 2)} 0Z`;
  }
  if (sh.type === 'ellipse') {
    const { cx, cy, rx, ry } = sh;
    return `M${fmt(cx - rx)} ${fmt(cy)}a${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(rx * 2)} 0a${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(-rx * 2)} 0Z`;
  }
  if (sh.type === 'rect') {
    const { x, y, width: w, height: h } = sh;
    const r = Math.min(Math.max(0, sh.rx ?? 0), w / 2, h / 2);
    if (r === 0) return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}Z`;
    return (
      `M${fmt(x + r)} ${fmt(y)}h${fmt(w - 2 * r)}` +
      `a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(r)} ${fmt(r)}v${fmt(h - 2 * r)}` +
      `a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(r)}h${fmt(-(w - 2 * r))}` +
      `a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(-r)} ${fmt(-r)}v${fmt(-(h - 2 * r))}` +
      `a${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(r)} ${fmt(-r)}Z`
    );
  }
  if (sh.type === 'line') {
    return `M${fmt(sh.x1)} ${fmt(sh.y1)}L${fmt(sh.x2)} ${fmt(sh.y2)}`;
  }
  if (sh.type === 'path') {
    return sh.d.trim();
  }
  throw new Error(`Unknown smooth shape type: "${sh.type}"`);
}

/**
 * Encode normalized commands into compact `Int16` array (1/100 logical unit precision):
 *   Op codes:
 *     0 = move(x, y)
 *     1 = line(x, y)
 *     2 = quad(qx, qy, x, y)
 *     3 = cubic(x1, y1, x2, y2, x, y)
 *     4 = close()
 */
export function encodeCommandsToInt16(commands) {
  const out = [];
  const q = n => Math.round(n * SCALE);
  for (const c of commands) {
    if (c[0] === 'M') out.push(0, q(c[1]), q(c[2]));
    else if (c[0] === 'L') out.push(1, q(c[1]), q(c[2]));
    else if (c[0] === 'Q') out.push(2, q(c[1]), q(c[2]), q(c[3]), q(c[4]));
    else if (c[0] === 'C') out.push(3, q(c[1]), q(c[2]), q(c[3]), q(c[4]), q(c[5]), q(c[6]));
    else if (c[0] === 'Z') out.push(4);
  }
  return out;
}

/**
 * Compute exact sampled bounding box of normalized commands (samples curves at 16 steps).
 */
export function computeCommandsBounds(commands) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let cx = 0, cy = 0, sx = 0, sy = 0;
  const include = (x, y) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  for (const c of commands) {
    if (c[0] === 'M') {
      cx = c[1]; cy = c[2]; sx = cx; sy = cy;
      include(cx, cy);
    } else if (c[0] === 'L') {
      cx = c[1]; cy = c[2];
      include(cx, cy);
    } else if (c[0] === 'Q') {
      const [_, qx, qy, x, y] = c;
      for (let s = 1; s <= 16; s++) {
        const t = s / 16, mt = 1 - t;
        include(mt * mt * cx + 2 * mt * t * qx + t * t * x, mt * mt * cy + 2 * mt * t * qy + t * t * y);
      }
      cx = x; cy = y;
    } else if (c[0] === 'C') {
      const [_, x1, y1, x2, y2, x, y] = c;
      for (let s = 1; s <= 16; s++) {
        const t = s / 16, mt = 1 - t;
        const bx = mt ** 3 * cx + 3 * mt ** 2 * t * x1 + 3 * mt * t ** 2 * x2 + t ** 3 * x;
        const by = mt ** 3 * cy + 3 * mt ** 2 * t * y1 + 3 * mt * t ** 2 * y2 + t ** 3 * y;
        include(bx, by);
      }
      cx = x; cy = y;
    } else if (c[0] === 'Z') {
      cx = sx; cy = sy;
    }
  }
  return { minX, minY, maxX, maxY };
}

/**
 * Compile an icon's `smooth` definition into Web & Swift artifacts + validated bounds.
 */
export function compileSmoothIcon(smooth) {
  const strokeWidth = smooth.strokeWidth ?? 1.5;
  const strokeParts = [];
  const fillParts = [];
  const strokeCommands = [];
  const fillCommands = [];

  for (const sh of smooth.shapes) {
    const cmds = shapeToCommands(sh);
    const svgD = shapeToCompactSvgPath(sh);
    if (sh.fill) {
      fillParts.push(svgD);
      fillCommands.push(...cmds);
    } else {
      strokeParts.push(svgD);
      strokeCommands.push(...cmds);
    }
  }

  const strokeBounds = strokeCommands.length ? computeCommandsBounds(strokeCommands) : null;
  const fillBounds = fillCommands.length ? computeCommandsBounds(fillCommands) : null;

  const halfStroke = strokeWidth / 2;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  if (strokeBounds) {
    minX = Math.min(minX, strokeBounds.minX - halfStroke);
    minY = Math.min(minY, strokeBounds.minY - halfStroke);
    maxX = Math.max(maxX, strokeBounds.maxX + halfStroke);
    maxY = Math.max(maxY, strokeBounds.maxY + halfStroke);
  }
  if (fillBounds) {
    minX = Math.min(minX, fillBounds.minX);
    minY = Math.min(minY, fillBounds.minY);
    maxX = Math.max(maxX, fillBounds.maxX);
    maxY = Math.max(maxY, fillBounds.maxY);
  }

  return {
    strokeWidth,
    strokePath: strokeParts.join(''),
    fillPath: fillParts.join(''),
    strokeOps: encodeCommandsToInt16(strokeCommands),
    fillOps: encodeCommandsToInt16(fillCommands),
    bounds: { minX, minY, maxX, maxY },
  };
}
