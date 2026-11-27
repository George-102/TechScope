import { select } from 'd3';

interface EvidencePayload {
  type: string;
  title: string;
  url: string;
}

interface HistoryPayload {
  date: string;
  ring: string;
  note: string;
}

interface BlipPayload {
  id: string;
  name: string;
  quadrant: string;
  ring: string;
  proficiency: string;
  description: string;
  experience: string;
  evidence: EvidencePayload[];
  resources: EvidencePayload[];
  lastUpdated: string;
  isNew: boolean;
  history: HistoryPayload[];
  tags: string[];
}

interface VersionPayload {
  id: string;
  label: string;
  date: string;
  positions: Record<string, { x: number; y: number; ring: string }>;
}

interface Payload {
  blips: BlipPayload[];
  quadrants: { id: string; label: string; color: string }[];
  rings: { id: string; label: string }[];
  proficiencies: { id: string; label: string }[];
  versions: VersionPayload[];
  base: string;
}

const dataNode = document.getElementById('radar-data') as HTMLScriptElement | null;
if (!dataNode) throw new Error('Missing radar data payload');
const data = JSON.parse(dataNode.textContent ?? '{}') as Payload;

const state = {
  quadrants: new Set(data.quadrants.map((item) => item.id)),
  rings: new Set(data.rings.map((item) => item.id)),
  query: '',
  view: 'radar' as 'radar' | 'list',
};

const params = new URLSearchParams(location.search);
const quadrantParam = params.get('quadrant');
if (quadrantParam && data.quadrants.some((item) => item.id === quadrantParam)) {
  state.quadrants = new Set([quadrantParam]);
}

const label = (kind: 'quadrants' | 'rings' | 'proficiencies', id: string): string =>
  data[kind].find((item) => item.id === id)?.label ?? id;

const color = (quadrantId: string): string =>
  data.quadrants.find((item) => item.id === quadrantId)?.color ?? '#1a1a1a';

function esc(value: string): string {
  return String(value).replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char];
  });
}

function matchesQuery(blip: BlipPayload): boolean {
  const query = state.query.trim().toLowerCase();
  if (!query) return true;
  return [blip.name, blip.description, ...blip.tags]
    .join(' ')
    .toLowerCase()
    .includes(query);
}

function isVisible(blip: BlipPayload): boolean {
  return (
    state.quadrants.has(blip.quadrant) &&
    state.rings.has(blip.ring) &&
    matchesQuery(blip)
  );
}

function apply(): void {
  const visibleIds = new Set(
    data.blips.filter(isVisible).map((blip) => blip.id),
  );

  document.querySelectorAll<SVGGElement>('.blip').forEach((element) => {
    const id = element.dataset.id ?? '';
    select(element)
      .transition()
      .duration(220)
      .style('opacity', visibleIds.has(id) ? 1 : 0.12)
      .style('pointer-events', visibleIds.has(id) ? 'auto' : 'none');
  });

  document.querySelectorAll<HTMLElement>('[data-blip-row]').forEach((row) => {
    row.hidden = !visibleIds.has(row.dataset.blipId ?? '');
  });

  const count = document.getElementById('visible-count');
  if (count) count.textContent = `显示 ${visibleIds.size} / ${data.blips.length}`;
}

function setVersion(id: string): void {
  const version = data.versions.find((item) => item.id === id);
  if (!version) return;

  document.querySelectorAll<SVGGElement>('.blip').forEach((element) => {
    const target = version.positions[element.dataset.id ?? ''];
    if (!target) return;
    const baseX = Number(element.dataset.x ?? 0);
    const baseY = Number(element.dataset.y ?? 0);
    element.dataset.ring = target.ring;
    select(element)
      .transition()
      .duration(600)
      .attr('transform', `translate(${target.x - baseX}, ${target.y - baseY})`);
  });

  document.querySelectorAll<HTMLElement>('[data-blip-row]').forEach((row) => {
    const target = version.positions[row.dataset.blipId ?? ''];
    if (!target) return;
    row.dataset.ring = target.ring;
    const labelNode = row.querySelector<HTMLElement>('[data-ring-label]');
    if (labelNode) labelNode.textContent = label('rings', target.ring);
  });

  apply();
}

function syncChips(): void {
  const chipOn = 'border-ink bg-ink text-white';
  const chipOff = 'border-line bg-white text-muted hover:border-muted';

  document.querySelectorAll<HTMLButtonElement>('[data-quadrant]').forEach((button) => {
    const active = state.quadrants.has(button.dataset.quadrant ?? '');
    button.dataset.active = String(active);
    button.setAttribute('aria-pressed', String(active));
    button.className = `rounded-full border px-3 py-1 text-xs transition-colors ${active ? chipOn : chipOff}`;
  });

  document.querySelectorAll<HTMLButtonElement>('[data-ring]').forEach((button) => {
    const active = state.rings.has(button.dataset.ring ?? '');
    button.dataset.active = String(active);
    button.setAttribute('aria-pressed', String(active));
    button.className = `rounded-full border px-3 py-1 text-xs transition-colors ${active ? chipOn : chipOff}`;
  });
}

function setView(view: 'radar' | 'list'): void {
  state.view = view;
  const radarView = document.getElementById('radar-view');
  const listView = document.getElementById('list-view');
  if (radarView) radarView.hidden = view !== 'radar';
  if (listView) listView.hidden = view !== 'list';

  document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((button) => {
    const active = button.dataset.view === view;
    button.className = `rounded border px-3 py-1.5 text-xs ${
      active
        ? 'border-ink bg-ink text-white'
        : 'border-line bg-white text-muted hover:border-muted'
    }`;
  });
}

function renderEvidence(items: EvidencePayload[]): string {
  if (!items.length) return '<li class="text-muted">暂无</li>';
  return items
    .map(
      (item) =>
        `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="text-accent hover:underline">${esc(item.title)} ↗</a></li>`,
    )
    .join('');
}

function renderDetail(blip: BlipPayload): string {
  const history = blip.history.length
    ? blip.history
        .map(
          (entry) =>
            `<li class="border-l-2 pl-3" style="border-color: ${color(blip.quadrant)}"><div class="text-xs text-muted">${esc(entry.date)} · ${esc(label('rings', entry.ring))}</div><div class="mt-0.5 text-sm">${esc(entry.note)}</div></li>`,
        )
        .join('')
    : '<li class="text-muted">暂无记录</li>';

  return `
    <div class="mb-4 flex items-center justify-between">
      <span class="text-xs font-medium uppercase tracking-widest" style="color: ${color(blip.quadrant)}">${esc(label('quadrants', blip.quadrant))}</span>
      <a href="${data.base}technologies/${esc(blip.id)}" class="text-xs text-accent hover:underline">完整档案 →</a>
    </div>
    <h2 class="text-2xl font-bold">${esc(blip.name)}</h2>
    <div class="mt-3 flex flex-wrap gap-2 text-xs">
      <span class="rounded-full bg-ink px-2.5 py-1 text-white">${esc(label('rings', blip.ring))}</span>
      <span class="rounded-full border border-line px-2.5 py-1">${esc(label('proficiencies', blip.proficiency))}</span>
      <span class="rounded-full border border-line px-2.5 py-1">${esc(blip.lastUpdated)}</span>
    </div>
    <p class="mt-5 text-sm leading-7">${esc(blip.description)}</p>
    <h3 class="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">实践经历</h3>
    <p class="mt-2 text-sm leading-7">${esc(blip.experience)}</p>
    <h3 class="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">成长轨迹</h3>
    <ul class="mt-3 space-y-3 text-sm">${history}</ul>
    <h3 class="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">能力证明</h3>
    <ul class="mt-2 space-y-1 text-sm">${renderEvidence(blip.evidence)}</ul>
    <h3 class="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">学习资源</h3>
    <ul class="mt-2 space-y-1 text-sm">${renderEvidence(blip.resources)}</ul>
  `;
}

function openDetail(id: string): void {
  const blip = data.blips.find((item) => item.id === id);
  const drawer = document.getElementById('detail-drawer');
  const content = document.getElementById('detail-content');
  if (!blip || !drawer || !content) return;
  const selected = (
    document.getElementById('version-select') as HTMLSelectElement | null
  )?.value;
  const version = data.versions.find((item) => item.id === selected);
  const position = version?.positions[id];
  const display = position ? { ...blip, ring: position.ring } : blip;
  content.innerHTML = renderDetail(display);
  drawer.hidden = false;
}

function closeDetail(): void {
  const drawer = document.getElementById('detail-drawer');
  if (drawer) drawer.hidden = true;
}

document.getElementById('version-select')?.addEventListener('change', (event) => {
  setVersion((event.target as HTMLSelectElement).value);
});

// Filters
document.querySelectorAll<HTMLButtonElement>('[data-quadrant]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.quadrant ?? '';
    if (state.quadrants.has(id)) state.quadrants.delete(id);
    else state.quadrants.add(id);
    syncChips();
    apply();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-ring]').forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.dataset.ring ?? '';
    if (state.rings.has(id)) state.rings.delete(id);
    else state.rings.add(id);
    syncChips();
    apply();
  });
});

document.getElementById('radar-search')?.addEventListener('input', (event) => {
  state.query = (event.target as HTMLInputElement).value;
  apply();
});

document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view as 'radar' | 'list'));
});

// Tooltip and detail
const tooltip = document.getElementById('radar-tooltip');

function positionTooltip(element: SVGGElement): void {
  if (!tooltip) return;
  const rect = element.getBoundingClientRect();
  tooltip.style.left = `${Math.min(window.innerWidth - 220, rect.left + rect.width / 2)}px`;
  tooltip.style.top = `${Math.max(8, rect.top - 58)}px`;
}

document.querySelectorAll<SVGGElement>('.blip').forEach((element) => {
  element.addEventListener('pointerenter', () => {
    if (!tooltip) return;
    const ring = label('rings', element.dataset.ring ?? '');
    const quadrant = label('quadrants', element.dataset.quadrant ?? '');
    tooltip.innerHTML = `<strong>${esc(element.dataset.name ?? '')}</strong><br><span>${esc(ring)} · ${esc(quadrant)}</span>`;
    tooltip.hidden = false;
    positionTooltip(element);
  });
  element.addEventListener('pointermove', () => positionTooltip(element));
  element.addEventListener('pointerleave', () => {
    if (tooltip) tooltip.hidden = true;
  });
  element.addEventListener('click', () => openDetail(element.dataset.id ?? ''));
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetail(element.dataset.id ?? '');
    }
  });
});

document.getElementById('detail-close')?.addEventListener('click', closeDetail);
document.getElementById('detail-drawer')?.addEventListener('click', (event) => {
  if (event.target === document.getElementById('detail-drawer')) closeDetail();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDetail();
});

syncChips();
setView('radar');
apply();
