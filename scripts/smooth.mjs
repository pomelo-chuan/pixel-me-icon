import { SVGPathData as Path, SVGPathDataTransformer } from 'svg-pathdata';

const KAPPA = 0.5522847498307936; // 4 * (sqrt(2) - 1) / 3
const SCALE = 100; // Fixed-point precision: 0.01 logical units

function fmt(n) {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
}

/**
 * Keep the original subdivision for Swift and OpenPencil. In particular, the
 * radius-corrected inner arc of moon was encoded as three cubics, not two.
 * Returns array of `[cp1x, cp1y, cp2x, cp2y, ex, ey]`.
 */
function arcToCubics(x1, y1, rxIn, ryIn, phiDeg, largeArcFlag, sweepFlag, x2, y2) {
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

// Expand shorthand before flattening arcs so S/T reflect the original controls.
function parsePath(d) {
  const path = new Path(d).toAbs().normalizeST().normalizeHVZ(false);
  if (!path.commands.some(c => c.type & Path.DRAWING_COMMANDS)) {
    throw new Error('Path has no drawing commands');
  }
  return path;
}

function toCommands(path) {
  return path.commands.flatMap(SVGPathDataTransformer.INFO((c, px, py) => {
    const { x, y, x1, y1, x2, y2 } = c;
    switch (c.type) {
      case Path.MOVE_TO: return [['M', x, y]];
      case Path.LINE_TO: return [['L', x, y]];
      case Path.QUAD_TO: return [['Q', x1, y1, x, y]];
      case Path.CURVE_TO: return [['C', x1, y1, x2, y2, x, y]];
      case Path.CLOSE_PATH: return [['Z']];
      case Path.ARC:
        return arcToCubics(px, py, c.rX, c.rY, c.xRot, c.lArcFlag, c.sweepFlag, x, y)
          .map(points => ['C', ...points]);
      default: throw new Error('Unexpected path command');
    }
  }));
}

export function parsePathToCommands(d) {
  return toCommands(parsePath(d));
}

// Preserve the winding and starting vertices of existing Swift primitives.
function shapeToCommands(sh, path) {
  if (sh.type === 'circle') return ellipseToCommands(sh.cx, sh.cy, sh.r, sh.r);
  if (sh.type === 'ellipse') return ellipseToCommands(sh.cx, sh.cy, sh.rx, sh.ry);
  if (sh.type === 'rect') return rectToCommands(sh.x, sh.y, sh.width, sh.height, sh.rx ?? 0);
  return toCommands(path);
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
    // Each shape starts at its own origin, even after concatenation.
    const d = sh.d.trim();
    return d.startsWith('m') ? new Path(d).toAbs().encode() : d.replace(/\s+/g, ' ');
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
  const q = n => {
    const value = Math.round(n * SCALE);
    if (!Number.isFinite(value) || value < -32768 || value > 32767) {
      throw new Error('Coordinate cannot be encoded as Int16');
    }
    return value;
  };
  for (const c of commands) {
    if (c[0] === 'M') out.push(0, q(c[1]), q(c[2]));
    else if (c[0] === 'L') out.push(1, q(c[1]), q(c[2]));
    else if (c[0] === 'Q') out.push(2, q(c[1]), q(c[2]), q(c[3]), q(c[4]));
    else if (c[0] === 'C') out.push(3, q(c[1]), q(c[2]), q(c[3]), q(c[4]), q(c[5]), q(c[6]));
    else if (c[0] === 'Z') out.push(4);
  }
  return out;
}

// Measure the actual SVG geometry, including native arcs and Bézier extrema.
// Rounded joins and caps extend the centerline by half the stroke width.
export function compileSmoothIcon(smooth) {
  const strokeWidth = smooth.strokeWidth ?? 1.5;
  const stroke = { parts: [], commands: [] };
  const fill = { parts: [], commands: [] };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const shape of smooth.shapes) {
    const d = shapeToCompactSvgPath(shape);
    const path = parsePath(d);
    const bounds = path.getBounds();
    const pad = shape.fill ? 0 : strokeWidth / 2;
    minX = Math.min(minX, bounds.minX - pad);
    minY = Math.min(minY, bounds.minY - pad);
    maxX = Math.max(maxX, bounds.maxX + pad);
    maxY = Math.max(maxY, bounds.maxY + pad);

    const target = shape.fill ? fill : stroke;
    target.parts.push(d);
    target.commands.push(...shapeToCommands(shape, path));
  }

  return {
    strokeWidth,
    strokePath: stroke.parts.join(''),
    fillPath: fill.parts.join(''),
    strokeOps: encodeCommandsToInt16(stroke.commands),
    fillOps: encodeCommandsToInt16(fill.commands),
    bounds: { minX, minY, maxX, maxY },
  };
}
