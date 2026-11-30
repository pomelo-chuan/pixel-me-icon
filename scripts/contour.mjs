/**
 * Exact orthogonal boundary contour tracer for binary pixel grids.
 *
 * Emits clockwise directed unit edges around each '#' pixel (interior on the right
 * in screen coordinates where +X is right, +Y is down), cancels opposing shared edges,
 * stitches closed non-crossing loops (turning right at checkerboard pinch vertices),
 * and collapses collinear runs into minimal orthogonal vertices.
 *
 * Output loops are properly oriented for BOTH even-odd and non-zero winding rules:
 * - Outer boundaries are clockwise (positive signed area in screen coords)
 * - Holes are counter-clockwise (negative signed area in screen coords)
 */

// Direction codes: 0=RIGHT (+1,0), 1=DOWN (0,+1), 2=LEFT (-1,0), 3=UP (0,-1)
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

function edgeKey(x1, y1, x2, y2) {
  return `${x1},${y1}>${x2},${y2}`;
}

export function pixelsToLoops(pixels) {
  const rows = pixels.length;
  const cols = pixels[0].length;

  // Store surviving directed edges; opposite duplicates cancel out
  const edgeMap = new Map();

  function addEdge(x1, y1, x2, y2, dir) {
    const rev = edgeKey(x2, y2, x1, y1);
    if (edgeMap.has(rev)) {
      edgeMap.delete(rev);
    } else {
      edgeMap.set(edgeKey(x1, y1, x2, y2), { x1, y1, x2, y2, dir });
    }
  }

  for (let y = 0; y < rows; y++) {
    const row = pixels[y];
    for (let x = 0; x < cols; x++) {
      if (row[x] !== '#') continue;
      addEdge(x, y, x + 1, y, 0);         // top -> right
      addEdge(x + 1, y, x + 1, y + 1, 1); // right -> down
      addEdge(x + 1, y + 1, x, y + 1, 2); // bottom -> left
      addEdge(x, y + 1, x, y, 3);         // left -> up
    }
  }

  // Index outgoing edges by start vertex
  const outgoing = new Map();
  for (const edge of edgeMap.values()) {
    const k = `${edge.x1},${edge.y1}`;
    if (!outgoing.has(k)) outgoing.set(k, []);
    outgoing.get(k).push(edge);
  }
  // Sort deterministically by direction
  for (const list of outgoing.values()) {
    list.sort((a, b) => a.dir - b.dir);
  }

  const visited = new Set();
  const loops = [];

  // Deterministic iteration order over vertices (top-to-bottom, left-to-right)
  const startEdges = [...edgeMap.values()].sort((a, b) =>
    a.y1 !== b.y1 ? a.y1 - b.y1 : a.x1 !== b.x1 ? a.x1 - b.x1 : a.dir - b.dir
  );

  for (const start of startEdges) {
    const startKey = edgeKey(start.x1, start.y1, start.x2, start.y2);
    if (visited.has(startKey)) continue;

    const raw = [];
    let curr = start;
    while (true) {
      const ck = edgeKey(curr.x1, curr.y1, curr.x2, curr.y2);
      if (visited.has(ck)) break;
      visited.add(ck);
      raw.push(curr);

      const nextList = (outgoing.get(`${curr.x2},${curr.y2}`) || []).filter(
        e => !visited.has(edgeKey(e.x1, e.y1, e.x2, e.y2))
      );
      if (nextList.length === 0) break;

      if (nextList.length === 1) {
        curr = nextList[0];
      } else {
        // Checkerboard pinch vertex: prefer turning right (inDir + 1) % 4 to stay on same pixel
        const preferDir = (curr.dir + 1) % 4;
        curr = nextList.find(e => e.dir === preferDir) ?? nextList[0];
      }
    }

    if (raw.length === 0) continue;

    // Collapse collinear edges into corner vertices
    const vertices = [];
    for (let i = 0; i < raw.length; i++) {
      const prev = raw[(i - 1 + raw.length) % raw.length];
      const currEdge = raw[i];
      if (prev.dir !== currEdge.dir) {
        vertices.push([currEdge.x1, currEdge.y1]);
      }
    }

    if (vertices.length >= 4) {
      loops.push(vertices);
    }
  }

  return loops;
}

/**
 * Serialize orthogonal integer loops to ultra-compact relative SVG path data.
 */
export function loopsToSvgPath(loops) {
  const parts = [];
  for (const pts of loops) {
    let [cx, cy] = pts[0];
    let d = `M${cx} ${cy}`;
    for (let i = 1; i < pts.length; i++) {
      const [nx, ny] = pts[i];
      if (nx !== cx) {
        d += `h${nx - cx}`;
        cx = nx;
      } else if (ny !== cy) {
        d += `v${ny - cy}`;
        cy = ny;
      }
    }
    d += 'z';
    parts.push(d);
  }
  return parts.join('');
}

/**
 * Greedy horizontal + vertical rectangle merging (for OpenPencil / canvas tools).
 */
export function mergeRects(pixels) {
  const rows = pixels.length;
  const cols = pixels[0].length;
  const rects = [];
  let prev = new Map();

  for (let y = 0; y < rows; y++) {
    const curr = new Map();
    const row = pixels[y];
    for (let x = 0; x < cols;) {
      if (row[x] !== '#') {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < cols && row[end] === '#') end++;
      const key = `${x}:${end}`;
      let rect = prev.get(key);
      if (rect) {
        rect[3]++;
      } else {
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

/**
 * Encode loops into compact UInt8 bytes for Swift:
 *   [loopCount, vCount0, x0, y0, x1, y1, ..., vCount1, ...]
 */
export function encodeLoopsToBytes(loops) {
  const bytes = [loops.length];
  for (const pts of loops) {
    if (pts.length > 255) {
      throw new Error(`Loop exceeds 255 vertices (${pts.length})`);
    }
    bytes.push(pts.length);
    for (const [x, y] of pts) {
      bytes.push(x, y);
    }
  }
  return bytes;
}

void DX;
void DY;
