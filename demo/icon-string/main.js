const { Engine, Bodies, Body, Composite, Constraint } = window.Matter;
const stage = document.querySelector('main');
const engine = Engine.create({ constraintIterations: 8 });
engine.gravity.y = 1.25;
const drags = new Map();
const slack = 1.25;
let style = 'pixel';
let names, collections, nodes, pitch, width, height;

function svg(name) {
  return '<svg aria-hidden="true" viewBox="0 0 16 16">' + collections[style][name].body + '</svg>';
}

function paint() {
  document.querySelector('#logo').innerHTML = svg('pixel-me');
  document.querySelector('#shuffle').innerHTML = svg('shuffle');
  document.querySelector('#reset').innerHTML = svg('reset');
  nodes.forEach(({ el }, i) => {
    el.innerHTML = svg(i === nodes.length - 1 ? 'heart-filled' : names[i]);
    el.firstChild.style.width = (pitch >= 36 ? 24 : 20) + 'px';
  });
}

function shuffle() {
  names = Object.keys(collections.pixel).filter(name => name !== 'heart-filled');
  for (let i = names.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
}

function reset() {
  drags.clear();
  Composite.clear(engine.world, false);
  Engine.clear(engine);
  stage.replaceChildren();
  width = stage.clientWidth;
  height = stage.clientHeight;
  pitch = width < 640 || height < 530 ? 28 : 36;
  const availableCols = Math.min(18, Math.floor(width / pitch) - 1);
  const cols = Math.max(1, Math.round(availableCols * 5 / 6));
  const tail = 2;
  const rows = Math.max(1, Math.min(8, Math.floor(height / pitch) - tail - 2));
  const locked = cols * rows;
  const toolbar = document.querySelector('nav').getBoundingClientRect();
  const title = document.querySelector('h1').getBoundingClientRect();
  const gap = toolbar.left - title.right;
  const inline = toolbar.top >= stage.offsetTop && gap >= cols * pitch + 24;
  const center = inline ? (title.right + toolbar.left) / 2 : width / 2;
  const left = center - (cols - 1) * pitch / 2;
  const top = inline ? toolbar.top + toolbar.height / 2 - stage.offsetTop
    : toolbar.bottom - stage.offsetTop + 12 + pitch / 2;
  const wall = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true });
  Composite.add(engine.world, [
    wall(-50, height / 2, 100, height + 200), wall(width + 50, height / 2, 100, height + 200),
    wall(width / 2, -50, width, 100), wall(width / 2, height + 50, width, 100),
  ]);
  nodes = [];
  for (let i = 0; i < locked + tail; ++i) {
    const row = Math.floor(i / cols);
    // Alternate direction so the last row always ends at the right edge.
    const col = (rows - row) % 2 ? i % cols : cols - 1 - i % cols;
    const x = left + (i < locked ? col : cols - 1) * pitch;
    const y = top + (i < locked ? row : rows + i - locked) * pitch;
    const body = Bodies.circle(x, y, pitch * 0.39, {
      frictionAir: 0.068, friction: 0.32, restitution: 0,
    });
    // Freeze after creation so Matter can restore the original mass on release.
    if (i < locked) Body.setStatic(body, true);
    const el = document.createElement('span');
    el.style.width = el.style.height = pitch + 'px';
    stage.append(el);
    Composite.add(engine.world, body);
    if (i) Composite.add(engine.world, Constraint.create({
      bodyA: nodes[i - 1].body, bodyB: body, length: pitch * slack,
    }));
    nodes.push({ el, body, index: i, pinned: i < locked });
    if (i >= locked - 1) enableDrag(nodes[i]);
    render(nodes[i]);
  }
  paint();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Body.setVelocity(nodes.at(-1).body, { x: -4, y: 0 });
  }
  wake();
}

function render({ el, body }) {
  const x = body.position.x - pitch / 2;
  const y = body.position.y - pitch / 2;
  el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
}

function enableDrag({ el, index }) {
  el.classList.add('draggable');
  el.onpointerdown = event => grab(event, index);
}

function release(node) {
  if (!node?.pinned) return;
  node.pinned = false;
  Body.setStatic(node.body, false);
  if (node.index > 0) enableDrag(nodes[node.index - 1]);
}

function freeReach(index, target) {
  for (let i = index - 1; i >= 0; --i) {
    const node = nodes[i];
    if (!node.body.isStatic) continue;
    if (!node.pinned) break;
    const { x, y } = node.body.position;
    const distance = Math.hypot(target.x - x, target.y - y);
    if (distance <= pitch * slack * (index - i)) break;
    release(node);
  }
}

function grab(event, index) {
  if (event.button !== 0 || [...drags.values()].some(d => d.index === index)) return;
  const { el, body } = nodes[index];
  el.setPointerCapture(event.pointerId);
  drags.set(event.pointerId, {
    index, moving: false,
    startX: event.clientX, startY: event.clientY, origin: { ...body.position },
    target: { ...body.position },
    time: event.timeStamp, vx: 0, vy: 0,
  });
}

stage.onpointermove = event => {
  const drag = drags.get(event.pointerId);
  if (!drag) return;
  const node = nodes[drag.index];
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.moving) {
    if (Math.hypot(dx, dy) < 3) return;
    release(node);
    Body.setStatic(node.body, true);
    node.el.classList.add('dragging');
    drag.moving = true;
  }
  const target = {
    x: Math.max(16, Math.min(width - 16, drag.origin.x + dx)),
    y: Math.max(16, Math.min(height - 16, drag.origin.y + dy)),
  };
  if (target.x === drag.target.x && target.y === drag.target.y) return;
  freeReach(drag.index, target);
  const dt = Math.max(1, event.timeStamp - drag.time);
  const blend = 1 - Math.exp(-dt / 32);
  drag.vx += ((target.x - drag.target.x) / dt - drag.vx) * blend;
  drag.vy += ((target.y - drag.target.y) / dt - drag.vy) * blend;
  drag.time = event.timeStamp;
  drag.target = target;
  wake();
};
stage.onlostpointercapture = event => {
  const drag = drags.get(event.pointerId);
  if (drag?.moving) {
    nodes[drag.index].el.classList.remove('dragging');
    const body = nodes[drag.index].body;
    Body.setStatic(body, false);
    // Matter velocities use pixels per 60 Hz frame. A pause cancels the throw.
    const speed = Math.hypot(drag.vx, drag.vy);
    const gain = Math.min(1000 / 60 * 0.65, pitch * 0.22 / (speed || 1));
    const fade = Math.exp(-Math.max(0, event.timeStamp - drag.time) / 42);
    Body.setVelocity(body, { x: drag.vx * gain * fade, y: drag.vy * gain * fade });
    wake();
  }
  drags.delete(event.pointerId);
};
stage.onkeydown = event => {
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!direction) return;
  event.preventDefault();
  release(nodes.findLast(node => node.pinned));
  Body.setVelocity(nodes.at(-1).body, { x: direction[0] * 12, y: direction[1] * 12 });
  wake();
};

const stepsPerSecond = 120;
const timestep = 1000 / stepsPerSecond;
let last, idleSteps = 0, running = false;
function wake() {
  idleSteps = 0;
  if (running) return;
  running = true;
  last = undefined;
  requestAnimationFrame(frame);
}

function settled() {
  // Measure displacement over a quarter second, including while a pointer is held still.
  if (++idleSteps % (stepsPerSecond / 4)) return false;
  if (idleSteps >= stepsPerSecond && nodes.every(({ pinned, body, rest }) =>
    pinned || Math.hypot(body.position.x - rest.x, body.position.y - rest.y) < 1)) return true;
  // Contacts in dense piles can keep correcting each other indefinitely.
  if (idleSteps >= 5 * stepsPerSecond) return true;
  for (const node of nodes) node.rest = { ...node.body.position };
  return false;
}

function frame(now) {
  last ??= now - timestep;
  last = Math.max(last, now - 100);
  while (now - last >= timestep) {
    // Spread sudden changes in reach across physics steps to avoid jolting the chain.
    for (const drag of drags.values()) {
      if (!drag.moving) continue;
      const body = nodes[drag.index].body;
      const dx = drag.target.x - body.position.x;
      const dy = drag.target.y - body.position.y;
      const follow = Math.min(1, pitch * 0.9 / (Math.hypot(dx, dy) || 1));
      Body.setPosition(body, { x: body.position.x + dx * follow, y: body.position.y + dy * follow });
    }
    // Slack links can fold freely. Only a taut link limits separation.
    for (const link of engine.world.constraints) {
      if (link.bodyA.isStatic && link.bodyB.isStatic) continue;
      const a = link.bodyA.position;
      const b = link.bodyB.position;
      const taut = Math.hypot(a.x - b.x, a.y - b.y) >= link.length;
      // A rigid correction can overshoot and toggle the link on every step.
      link.stiffness = taut ? 0.75 : 0;
      link.damping = taut ? 0.03 : 0;
    }
    Engine.update(engine, timestep);
    last += timestep;
    if (settled()) {
      for (const { body } of nodes) {
        if (body.isStatic) continue;
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      }
      running = false;
      break;
    }
  }
  for (const node of nodes) if (!node.pinned) render(node);
  if (running) requestAnimationFrame(frame);
}

async function load(style) {
  const response = await fetch((document.body.dataset.icons || '') + style + '.json');
  if (!response.ok) throw new Error(response.statusText);
  return (await response.json()).icons;
}

try {
  if (window.frameElement && document.body.dataset.icons) {
    document.body.classList.add('embedded');
    const root = window.parent.document.documentElement;
    const syncTheme = () => {
      const theme = window.parent.getComputedStyle(root);
      for (const key of ['--bg', '--ink', '--muted', '--bg-subtle', '--accent-soft']) {
        document.documentElement.style.setProperty(key, theme.getPropertyValue(key));
      }
    };
    syncTheme();
    new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  const [pixel, smooth] = await Promise.all([load('pixel'), load('smooth')]);
  collections = { pixel, smooth };
  shuffle();
  reset();
  document.querySelector('#reset').onclick = reset;
  document.querySelector('#shuffle').onclick = () => { shuffle(); reset(); };
  const buttons = document.querySelectorAll('[data-style]');
  for (const button of buttons) button.onclick = () => {
    style = button.dataset.style;
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    paint();
  };
  new ResizeObserver(() => {
    if (width !== stage.clientWidth || height !== stage.clientHeight) reset();
  }).observe(stage);
} catch (error) {
  stage.textContent = 'Could not load the icon string. Reload to try again.';
  console.error(error);
}
