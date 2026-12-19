import { toCamelCase } from '../lib/snippets';

const grid = document.querySelector<HTMLElement>('#icon-grid')!;
const search = document.querySelector<HTMLInputElement>('#icon-search')!;
const groups = new Map(Array.from(document.querySelectorAll<HTMLButtonElement>('.cat-pill'), button =>
  [button.dataset.group!, button] as const));
const cards = Array.from(grid.querySelectorAll<HTMLAnchorElement>('.icon-card'), button => {
  const { name, group, label } = button.dataset;
  const category = groups.get(group!)!;
  const terms = [name, group, label, button.dataset.aliases, category.dataset.labels, toCamelCase(name!)].join('\n').toLowerCase();
  return { button, group, terms };
});
let group = 'all';

function activate(selector: string, attribute: string, choice: string) {
  document.querySelectorAll<HTMLButtonElement>(selector + ' button').forEach(button => {
    const active = button.dataset[attribute] === choice;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function updateUrl() {
  const url = new URL(location.href);
  const params = { q: search.value, group: group === 'all' ? '' : group };
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  url.searchParams.delete('icon');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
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

function restore() {
  const params = new URLSearchParams(location.search);
  const legacy = params.get('icon');
  const match = legacy && cards.find(card => card.button.dataset.name === legacy);
  if (match) {
    location.replace(match.button.href);
    return;
  }
  search.value = params.get('q') ?? '';
  group = params.get('group') || 'all';
  if (!groups.has(group)) group = 'all';
  applyFilters();
}

function applyFilters() {
  filterCards();
  updateUrl();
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
});
onChoice('size-seg', 'size', choice => {
  grid.style.setProperty('--icon-size', choice + 'px');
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
  const button = (event.target as Element).closest<HTMLAnchorElement>('.icon-card');
  if (!button || !event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
  event.preventDefault();
  window.__pmiCopy(button.dataset.name!);
});

document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && document.activeElement !== search) {
    event.preventDefault();
    search.focus();
  }
});
window.addEventListener('popstate', restore);
restore();
