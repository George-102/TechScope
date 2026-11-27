import { z } from 'zod';
import { isHttpUrl, isIsoDate, isTechnologyId, isYearMonth } from './validation';

const nonEmpty = z.string().trim().min(1);

const evidenceSchema = z.object({
  type: z.enum(['github', 'blog', 'project', 'doc', 'talk']),
  title: nonEmpty,
  url: nonEmpty.refine(isHttpUrl, 'URL must use http or https'),
});

const ringSchema = z.enum(['adopt', 'trial', 'assess', 'caution']);

export const technologySchema = z
  .object({
    id: nonEmpty.refine(isTechnologyId, 'ID must use lowercase kebab case'),
    name: nonEmpty,
    quadrant: z.enum([
      'techniques',
      'tools',
      'platforms',
      'languages-and-frameworks',
    ]),
    ring: ringSchema,
    proficiency: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
    description: nonEmpty,
    experience: nonEmpty,
    evidence: z.array(evidenceSchema).default([]),
    resources: z.array(evidenceSchema).default([]),
    lastUpdated: nonEmpty.refine(isIsoDate, 'Date must be a valid YYYY-MM-DD date'),
    isNew: z.boolean().default(false),
    history: z
      .array(
        z.object({
          date: nonEmpty.refine(isYearMonth, 'Date must be a valid YYYY-MM month'),
          ring: ringSchema,
          note: nonEmpty,
        }),
      )
      .default([]),
    tags: z.array(nonEmpty).default([]),
  })
  .superRefine((technology, context) => {
    for (let index = 1; index < technology.history.length; index += 1) {
      if (technology.history[index].date <= technology.history[index - 1].date) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['history', index, 'date'],
          message: 'History dates must be in strictly ascending order',
        });
      }
    }
  });

export function assertUniqueTechnologyIds(entries: readonly { id: string }[]): void {
  const ids = new Set<string>();
  for (const entry of entries) {
    if (ids.has(entry.id)) {
      throw new Error(`Duplicate technology id: ${entry.id}`);
    }
    ids.add(entry.id);
  }
}
