import { z } from 'zod';
import { isIsoDate, isTechnologyId } from './validation';

const nonEmpty = z.string().trim().min(1);

export const technologySchema = z.object({
  name: nonEmpty,
  quadrant: z.enum([
    'techniques',
    'tools',
    'platforms',
    'languages-and-frameworks',
  ]),
  ring: z.enum(['adopt', 'trial', 'assess', 'caution']),
  description: nonEmpty,
  lastUpdated: nonEmpty.refine(isIsoDate, 'Date must be a valid YYYY-MM-DD date'),
});

export function assertValidTechnologyIds(entries: readonly { id: string }[]): void {
  const ids = new Set<string>();
  for (const entry of entries) {
    if (!isTechnologyId(entry.id)) {
      throw new Error(`Invalid technology id: ${entry.id}`);
    }
    if (ids.has(entry.id)) {
      throw new Error(`Duplicate technology id: ${entry.id}`);
    }
    ids.add(entry.id);
  }
}
