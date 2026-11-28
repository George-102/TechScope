export {};

const tooltip = document.getElementById('ring-tooltip');
const finePointer = window.matchMedia('(pointer: fine)');
let activeButton: HTMLButtonElement | null = null;
let pinnedButton: HTMLButtonElement | null = null;

function positionTooltip(button: HTMLButtonElement): void {
  if (!tooltip) return;
  const anchor = button.getBoundingClientRect();
  const width = tooltip.offsetWidth;
  const height = tooltip.offsetHeight;
  const left = Math.max(
    8,
    Math.min(window.innerWidth - width - 8, anchor.left + anchor.width / 2 - width / 2),
  );
  const above = anchor.top - height - 8;
  const top = Math.max(
    8,
    Math.min(
      window.innerHeight - height - 8,
      above >= 8 ? above : anchor.bottom + 8,
    ),
  );
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function hideTooltip(button: HTMLButtonElement | null = activeButton): void {
  if (!button || !tooltip) return;
  tooltip.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  if (activeButton === button) activeButton = null;
}

function showTooltip(button: HTMLButtonElement): void {
  if (!tooltip) return;
  if (activeButton && activeButton !== button) hideTooltip(activeButton);
  activeButton = button;
  tooltip.textContent = button.dataset.tooltip ?? '';
  tooltip.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  positionTooltip(button);
}

document.querySelectorAll<HTMLButtonElement>('[data-ring-help]').forEach((button) => {
  button.addEventListener('pointerenter', () => {
    if (finePointer.matches) showTooltip(button);
  });
  button.addEventListener('pointerleave', () => {
    if (pinnedButton !== button) hideTooltip(button);
  });
  button.addEventListener('focus', () => showTooltip(button));
  button.addEventListener('blur', () => {
    if (pinnedButton !== button) hideTooltip(button);
  });
  button.addEventListener('click', () => {
    if (pinnedButton === button) {
      pinnedButton = null;
      hideTooltip(button);
      return;
    }
    pinnedButton = button;
    showTooltip(button);
  });
});

document.addEventListener('pointerdown', (event) => {
  if (!(event.target instanceof Node)) return;
  if (event.target instanceof Element && event.target.closest('[data-ring-help]')) return;
  if (tooltip?.contains(event.target)) return;
  pinnedButton = null;
  hideTooltip();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !activeButton) return;
  const button = activeButton;
  button.focus();
  pinnedButton = null;
  hideTooltip(button);
});

window.addEventListener('resize', () => {
  if (activeButton) positionTooltip(activeButton);
});
window.addEventListener('scroll', () => {
  if (activeButton) positionTooltip(activeButton);
}, { passive: true });

document.querySelectorAll<HTMLDetailsElement>('[data-technology-details]').forEach((details) => {
  const indicator = details.querySelector<HTMLElement>('[data-details-indicator]');
  const syncIndicator = () => {
    if (indicator) indicator.textContent = details.open ? '收起' : '展开更多';
  };
  details.addEventListener('toggle', syncIndicator);
  syncIndicator();
});

document.querySelectorAll<SVGAElement>('[data-technology-link]').forEach((link) => {
  link.addEventListener('click', () => {
    const id = link.dataset.technologyLink;
    if (!id) return;
    const details = document.getElementById(`technology-${id}`);
    if (details instanceof HTMLDetailsElement && !details.open) details.open = true;
  });
});
