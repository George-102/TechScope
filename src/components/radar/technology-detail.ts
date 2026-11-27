export interface TechnologyDetail {
  number: number;
  name: string;
  ring: string;
  descriptionHtml: string;
  history: { date: string; ring: string; note: string }[];
}

export function escapeHtml(value: string): string {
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

export function renderTechnologyDetail(
  technology: TechnologyDetail,
  ringLabels: Record<string, string>,
  headingLevel: 'h1' | 'h2' = 'h2',
): string {
  const history = technology.history.length
    ? `
      <details class="group mt-10 border-t border-line pt-5">
        <summary class="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
          <span>Blip history</span>
          <svg class="h-4 w-4 text-muted transition-transform group-open:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </summary>
        <ol class="mt-5 space-y-5">
          ${technology.history
            .map(
              (entry) => `
                <li class="border-l-2 border-line pl-4">
                  <div class="text-xs text-muted">${escapeHtml(entry.date)} · ${escapeHtml(ringLabels[entry.ring] ?? entry.ring)}</div>
                  <p class="mt-1.5 text-sm leading-6">${escapeHtml(entry.note)}</p>
                </li>
              `,
            )
            .join('')}
        </ol>
      </details>
    `
    : '';

  return `
    <div class="inline-flex rounded-full bg-chip px-3 py-1 text-xs font-medium text-chip-fg">
      ${escapeHtml(ringLabels[technology.ring] ?? technology.ring)}
    </div>
    <${headingLevel} id="technology-detail-title" class="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
      ${technology.number}. ${escapeHtml(technology.name)}
    </${headingLevel}>
    <div class="technology-description mt-6 max-w-prose text-base leading-8">${technology.descriptionHtml}</div>
    ${history}
  `;
}
