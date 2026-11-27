import {
  escapeHtml,
  renderTechnologyDetail,
  type TechnologyDetail,
} from './technology-detail';

interface BlipPayload extends TechnologyDetail {
  id: string;
  changeType: 'added' | 'removed' | 'moved-in' | 'moved-out' | 'unchanged';
  quadrant: string;
}

interface Payload {
  blips: BlipPayload[];
  quadrants: { id: string; label: string }[];
  rings: { id: string; label: string }[];
}

const dataNode = document.getElementById('radar-data') as HTMLScriptElement | null;
if (!dataNode) throw new Error('Missing radar data payload');
const data = JSON.parse(dataNode.textContent ?? '{}') as Payload;

const label = (kind: 'quadrants' | 'rings', id: string): string =>
  data[kind].find((item) => item.id === id)?.label ?? id;

const ringLabels = Object.fromEntries(data.rings.map((ring) => [ring.id, ring.label]));
const changeLabels: Record<BlipPayload['changeType'], string> = {
  added: '新增',
  removed: '移除',
  'moved-in': '环内前进',
  'moved-out': '环内外移',
  unchanged: '无变化',
};

function renderDetail(blip: BlipPayload): string {
  return renderTechnologyDetail(blip, ringLabels);
}

let activeTrigger: HTMLElement | SVGElement | null = null;

function openDetail(id: string, trigger: HTMLElement | SVGElement): void {
  const blip = data.blips.find((item) => item.id === id);
  const drawer = document.getElementById('detail-drawer');
  const content = document.getElementById('detail-content');
  if (!blip || !drawer || !content) return;
  activeTrigger = trigger;
  content.innerHTML = renderDetail(blip);
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  drawer.querySelector<HTMLButtonElement>('#detail-close')?.focus();
}

function closeDetail(): void {
  const drawer = document.getElementById('detail-drawer');
  if (!drawer || drawer.hidden) return;
  drawer.hidden = true;
  document.body.style.overflow = '';
  activeTrigger?.focus();
  activeTrigger = null;
}

// Tooltip and detail
const tooltip = document.getElementById('radar-tooltip');
const radarView = document.getElementById('radar-view');
const finePointer = window.matchMedia('(pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let tooltipFrame = 0;
let tooltipTarget = { x: 0, y: 0 };
let tooltipCurrent = { x: 0, y: 0 };
let radarBounds: DOMRect | null = null;

function renderTooltipPosition(): void {
  if (!tooltip) return;
  tooltip.style.left = `${tooltipCurrent.x}px`;
  tooltip.style.top = `${tooltipCurrent.y}px`;
}

function animateTooltip(): void {
  tooltipCurrent = {
    x: tooltipCurrent.x + (tooltipTarget.x - tooltipCurrent.x) * 0.32,
    y: tooltipCurrent.y + (tooltipTarget.y - tooltipCurrent.y) * 0.32,
  };
  renderTooltipPosition();
  if (
    Math.abs(tooltipTarget.x - tooltipCurrent.x) > 0.5 ||
    Math.abs(tooltipTarget.y - tooltipCurrent.y) > 0.5
  ) {
    tooltipFrame = requestAnimationFrame(animateTooltip);
  } else {
    tooltipFrame = 0;
  }
}

function positionTooltip(
  element: SVGGElement,
  event?: PointerEvent,
  immediate = false,
): void {
  if (!tooltip) return;
  const rect = element.getBoundingClientRect();
  tooltipTarget = {
    x: Math.max(
      8,
      Math.min(
        window.innerWidth - 220,
        event ? event.clientX + 14 : rect.left + rect.width / 2,
      ),
    ),
    y: Math.max(8, event ? event.clientY - 58 : rect.top - 58),
  };
  if (immediate || reducedMotion.matches) {
    cancelAnimationFrame(tooltipFrame);
    tooltipFrame = 0;
    tooltipCurrent = tooltipTarget;
    renderTooltipPosition();
    return;
  }
  if (!tooltipFrame) tooltipFrame = requestAnimationFrame(animateTooltip);
}

radarView?.addEventListener('pointerenter', () => {
  radarBounds = radarView.getBoundingClientRect();
});

radarView?.addEventListener(
  'pointermove',
  (event) => {
    if (!finePointer.matches || reducedMotion.matches) return;
    radarBounds ??= radarView.getBoundingClientRect();
    radarView.style.setProperty('--pointer-x', `${event.clientX - radarBounds.left}px`);
    radarView.style.setProperty('--pointer-y', `${event.clientY - radarBounds.top}px`);
    radarView.classList.add('has-pointer');
  },
  { passive: true },
);

radarView?.addEventListener('pointerleave', () => {
  radarBounds = null;
  radarView.classList.remove('has-pointer');
});

window.addEventListener('resize', () => {
  radarBounds = null;
});
window.addEventListener('scroll', () => {
  radarBounds = null;
}, { passive: true });

document.querySelectorAll<SVGGElement>('.blip').forEach((element) => {
  element.addEventListener('pointerenter', () => {
    if (!tooltip || !finePointer.matches) return;
    const ring = label('rings', element.dataset.ring ?? '');
    const quadrant = label('quadrants', element.dataset.quadrant ?? '');
    const blip = data.blips.find((item) => item.id === element.dataset.id);
    tooltip.innerHTML = `<strong>${blip?.number ?? ''}. ${escapeHtml(element.dataset.name ?? '')}</strong><br><span>${escapeHtml(ring)} · ${escapeHtml(quadrant)}${blip ? ` · ${escapeHtml(changeLabels[blip.changeType])}` : ''}</span>`;
    tooltip.hidden = false;
    positionTooltip(element, undefined, true);
  });
  element.addEventListener('pointermove', (event) => {
    if (finePointer.matches) positionTooltip(element, event);
  });
  element.addEventListener('pointerleave', () => {
    cancelAnimationFrame(tooltipFrame);
    tooltipFrame = 0;
    if (tooltip) tooltip.hidden = true;
  });
  element.addEventListener('click', () => openDetail(element.dataset.id ?? '', element));
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetail(element.dataset.id ?? '', element);
    }
  });
});

document.getElementById('detail-close')?.addEventListener('click', closeDetail);
document.getElementById('detail-drawer')?.addEventListener('click', (event) => {
  if (event.target === document.getElementById('detail-drawer')) closeDetail();
});
document.addEventListener('keydown', (event) => {
  const drawer = document.getElementById('detail-drawer');
  if (event.key === 'Escape') {
    closeDetail();
    return;
  }
  if (event.key !== 'Tab' || !drawer || drawer.hidden) return;

  const focusable = Array.from(
    drawer.querySelectorAll<HTMLElement>(
      'button, summary, a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute('disabled') && element.getClientRects().length);
  const first = focusable[0];
  const last = focusable.at(-1);
  if (!first || !last) return;

  if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
});
