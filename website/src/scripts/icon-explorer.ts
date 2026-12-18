import { snippetTokens, toCamelCase, type Style } from '../lib/snippets';

const grid = document.querySelector<HTMLElement>('#icon-grid')!;
const drawer = document.querySelector<HTMLDialogElement>('#inspector-drawer')!;
const search = document.querySelector<HTMLInputElement>('#icon-search')!;
const mobile = matchMedia('(max-width: 820px)');
const groups = new Map(Array.from(document.querySelectorAll<HTMLButtonElement>('.cat-pill'), button =>
  [button.dataset.group!, button] as const));
const cards = Array.from(grid.querySelectorAll<HTMLButtonElement>('.icon-card'), button => {
  const { name, group, label } = button.dataset;
  const category = groups.get(group!)!;
  const groupLabel = category.querySelector('span')!.textContent!;
  const terms = [name, group, label, category.dataset.labels, toCamelCase(name!)].join('\n').toLowerCase();
  return { button, name: name!, group, groupLabel, terms };
});
type Card = typeof cards[number];
const byName = new Map(cards.map(card => [card.name, card]));
let selected: Card | undefined;
let group = 'all';
let style: Style = 'pixel';
let size = 32;

function activate(selector: string, attribute: string, choice: string) {
  document.querySelectorAll<HTMLButtonElement>(selector + ' button').forEach(button => {
    const active = button.dataset[attribute] === choice;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function updateUrl(push = false) {
  const url = new URL(location.href);
  const params = { q: search.value, group: group === 'all' ? '' : group, icon: selected?.name };
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) {
    if (push) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url);
  }
}

function filterCards() {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const card of cards) {
    const visible = (group === 'all' || card.group === group) && card.terms.includes(query);
    if (card.button.hidden === visible) card.button.hidden = !visible;
    if (visible) count++;
  }
  activate('#cat-bar', 'group', group);
  document.getElementById('empty-state')!.hidden = count > 0;
  grid.hidden = count === 0;
}

function svg(card: Card, variant: Style, side: number) {
  const source = card.button.querySelector<SVGSVGElement>('.' + variant + ' svg')!;
  const clone = source.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(side));
  clone.setAttribute('height', String(side));
  return clone;
}

function svgFile(card: Card) {
  const icon = svg(card, style, 16);
  icon.removeAttribute('aria-hidden');
  return icon.outerHTML + '\n';
}

const rows = Array.from(drawer.querySelectorAll<HTMLElement>('.snippet-row'));
function renderSnippets() {
  activate('#insp-style-seg', 'snippetStyle', style);
  if (!selected) return;
  const card = selected;
  snippetTokens(card.name, style, size).forEach((parts, index) => {
    const code = rows[index].querySelector('code')!;
    code.replaceChildren(...parts.map(part => {
      if (typeof part === 'string') return part;
      const token = document.createElement('span');
      token.className = 'syntax-' + part.kind;
      token.textContent = part.text;
      return token;
    }));
  });
}

function syncInspector() {
  if (drawer.open && (!selected || drawer.matches(':modal') !== mobile.matches)) drawer.close();
  if (!selected || drawer.open) return;
  if (mobile.matches) drawer.showModal();
  else drawer.show();
  drawer.querySelector('.drawer-body')!.scrollTop = 0;
}

function select(card?: Card, scroll = false) {
  const previous = selected;
  previous?.button.classList.remove('selected');
  selected = card;
  if (card) {
    card.button.classList.add('selected');
    document.getElementById('insp-name')!.textContent = card.name;
    document.getElementById('insp-group')!.textContent = card.groupLabel;
    for (const variant of ['pixel', 'smooth'] as const) {
      document.getElementById('insp-stage-' + variant)!.replaceChildren(svg(card, variant, 80));
    }
    const variant = grid.dataset.variant;
    if (variant === 'pixel' || variant === 'smooth') style = variant;
    renderSnippets();
  }
  syncInspector();
  if (!card && scroll) previous?.button.focus({ preventScroll: true });
  if (scroll && !mobile.matches) {
    // History traversal restores the old scroll offset after popstate.
    requestAnimationFrame(() => {
      if (selected !== card || mobile.matches) return;
      (card ?? previous)?.button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }
}

function restore() {
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') ?? '';
  group = params.get('group') || 'all';
  if (!groups.has(group)) group = 'all';
  const card = byName.get(params.get('icon') ?? '');
  filterCards();
  // A shared icon link takes priority over stale filters from older URLs.
  if (card?.button.hidden) {
    group = 'all';
    search.value = '';
    filterCards();
  }
  select(card, !!card || !!selected);
  updateUrl();
}

function applyFilters() {
  filterCards();
  if (selected?.button.hidden) select();
  updateUrl();
}

function closeInspector() {
  select(undefined, true);
  updateUrl(true);
}

function onChoice(id: string, key: string, change: (choice: string) => void) {
  const selector = '#' + id;
  const container = document.getElementById(id)!;
  activate(selector, key, container.querySelector<HTMLButtonElement>('.active')!.dataset[key]!);
  container.addEventListener('click', event => {
    const choice = (event.target as Element).closest('button')?.dataset[key];
    if (!choice) return;
    activate(selector, key, choice);
    change(choice);
  });
}

onChoice('cat-bar', 'group', choice => {
  group = choice;
  applyFilters();
});
onChoice('variant-seg', 'variant', choice => {
  grid.dataset.variant = choice;
  if (choice === 'pixel' || choice === 'smooth') {
    style = choice;
    renderSnippets();
  }
});
onChoice('size-seg', 'size', choice => {
  size = Number(choice);
  grid.style.setProperty('--icon-size', size + 'px');
  renderSnippets();
});
onChoice('insp-style-seg', 'snippetStyle', choice => {
  style = choice as Style;
  renderSnippets();
});

search.addEventListener('input', applyFilters);
document.getElementById('reset-filters')!.onclick = () => {
  group = 'all';
  search.value = '';
  applyFilters();
};

declare global {
  interface Window {
    __pmiCopy(text: string, label?: string): Promise<boolean>;
  }
}

grid.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('.icon-card');
  if (!button) return;
  if (event.shiftKey) return void window.__pmiCopy(button.dataset.name!);
  select(byName.get(button.dataset.name!), true);
  updateUrl(true);
});

for (const row of rows) {
  const button = row.querySelector('button')!;
  button.onclick = () => window.__pmiCopy(row.querySelector('code')!.textContent!);
}
const linkButton = document.getElementById('insp-copy-link')!;
linkButton.onclick = () => {
  if (selected) window.__pmiCopy(new URL(drawer.dataset.textBase! + selected.name + '.md', location.href).href);
};
const svgButton = document.getElementById('insp-copy-svg')!;
svgButton.onclick = () => {
  if (selected) window.__pmiCopy(svgFile(selected));
};
document.getElementById('insp-download-svg')!.onclick = () => {
  if (!selected) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([svgFile(selected)], { type: 'image/svg+xml' }));
  link.download = selected.name + (style === 'smooth' ? '-smooth' : '') + '.svg';
  link.click();
  URL.revokeObjectURL(link.href);
};
document.getElementById('drawer-close')!.onclick = closeInspector;
drawer.addEventListener('cancel', event => {
  event.preventDefault();
  closeInspector();
});
drawer.addEventListener('click', event => {
  if (!mobile.matches || event.target !== drawer) return;
  const rect = drawer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) closeInspector();
});
document.addEventListener('keydown', event => {
  if (drawer.matches(':modal')) return;
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && document.activeElement !== search) {
    event.preventDefault();
    search.focus();
  } else if (event.key === 'Escape' && selected) closeInspector();
});
mobile.addEventListener('change', syncInspector);
window.addEventListener('popstate', restore);
restore();
