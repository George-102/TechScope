const gridNode = document.getElementById('tech-grid');
if (!gridNode) throw new Error('Missing technology grid');
const grid: HTMLElement = gridNode;

const searchInput = document.getElementById('tech-search') as HTMLInputElement | null;
const sortSelect = document.getElementById('tech-sort') as HTMLSelectElement | null;
const countLabel = document.getElementById('tech-count');

const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-tech-card]'));
const state = {
  quadrants: new Set<string>(),
  rings: new Set<string>(),
  query: '',
  sort: 'name',
};

function syncChips(): void {
  const on = 'border-chip-border bg-chip text-chip-fg';
  const off = 'border-line bg-surface text-muted hover:border-line-strong';
  document.querySelectorAll<HTMLButtonElement>('[data-tech-quadrant]').forEach((button) => {
    const active = state.quadrants.has(button.dataset.techQuadrant ?? '');
    button.className = `rounded-full border px-3 py-1 text-xs transition-colors ${active ? on : off}`;
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tech-ring]').forEach((button) => {
    const active = state.rings.has(button.dataset.techRing ?? '');
    button.className = `rounded-full border px-3 py-1 text-xs transition-colors ${active ? on : off}`;
    button.setAttribute('aria-pressed', String(active));
  });
}

function apply(): void {
  let visible = 0;
  for (const card of cards) {
    const quadrantOk = !state.quadrants.size || state.quadrants.has(card.dataset.quadrant ?? '');
    const ringOk = !state.rings.size || state.rings.has(card.dataset.ring ?? '');
    const query = state.query.trim().toLowerCase();
    const haystack = `${card.dataset.name ?? ''} ${card.dataset.description ?? ''} ${card.dataset.tags ?? ''}`.toLowerCase();
    const show = quadrantOk && ringOk && (!query || haystack.includes(query));
    card.hidden = !show;
    if (show) visible += 1;
  }

  if (countLabel) countLabel.textContent = `显示 ${visible} / ${cards.length}`;

  const compare = (a: HTMLElement, b: HTMLElement): number => {
    if (state.sort === 'updated') {
      return (b.dataset.updated ?? '').localeCompare(a.dataset.updated ?? '');
    }
    if (state.sort === 'ring') {
      return Number(a.dataset.ringOrder ?? 9) - Number(b.dataset.ringOrder ?? 9);
    }
    if (state.sort === 'proficiency') {
      return (
        Number(b.dataset.profOrder ?? 0) - Number(a.dataset.profOrder ?? 0) ||
        (a.dataset.name ?? '').localeCompare(b.dataset.name ?? '')
      );
    }
    return (a.dataset.name ?? '').localeCompare(b.dataset.name ?? '');
  };

  [...cards]
    .sort(compare)
    .forEach((card) => grid.appendChild(card));
}

document.querySelectorAll<HTMLButtonElement>('[data-tech-quadrant]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.techQuadrant ?? '';
    if (state.quadrants.has(id)) state.quadrants.delete(id);
    else state.quadrants.add(id);
    syncChips();
    apply();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-tech-ring]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.techRing ?? '';
    if (state.rings.has(id)) state.rings.delete(id);
    else state.rings.add(id);
    syncChips();
    apply();
  });
});

searchInput?.addEventListener('input', () => {
  state.query = searchInput.value;
  apply();
});

sortSelect?.addEventListener('change', () => {
  state.sort = sortSelect.value;
  apply();
});

syncChips();
apply();
