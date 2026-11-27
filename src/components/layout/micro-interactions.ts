export {};

const finePointer = window.matchMedia('(pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncMotionPreference(): void {
  document.documentElement.classList.toggle(
    'micro-interactions-enabled',
    finePointer.matches && !reducedMotion.matches,
  );
}

function interactiveTarget(target: EventTarget | null): Element | null {
  return target instanceof Element ? target.closest('a, button, .blip') : null;
}

function clearHovered(): void {
  document.querySelectorAll('.is-hovered').forEach((element) => {
    element.classList.remove('is-hovered');
  });
}

document.addEventListener('pointerover', (event) => {
  if (!document.documentElement.classList.contains('micro-interactions-enabled')) return;
  const target = interactiveTarget(event.target);
  if (!target) return;
  const hovered = document.querySelector('.is-hovered');
  if (hovered && hovered !== target) hovered.classList.remove('is-hovered');
  target.classList.add('is-hovered');
});

document.addEventListener('pointerout', (event) => {
  const target = interactiveTarget(event.target);
  if (!target) return;
  const nextTarget = event.relatedTarget;
  if (nextTarget instanceof Node && target.contains(nextTarget)) return;
  target.classList.remove('is-hovered');
});

window.addEventListener('blur', clearHovered);
finePointer.addEventListener('change', syncMotionPreference);
reducedMotion.addEventListener('change', syncMotionPreference);

syncMotionPreference();
