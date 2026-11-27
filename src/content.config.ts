import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const evidenceSchema = z.object({
  type: z.enum(['github', 'blog', 'project', 'doc', 'talk']),
  title: z.string(),
  url: z.string().url(),
});

const technologies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/technologies' }),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    quadrant: z.enum([
      'techniques',
      'tools',
      'platforms',
      'languages-and-frameworks',
    ]),
    ring: z.enum(['adopt', 'trial', 'assess', 'caution']),
    proficiency: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
    description: z.string(),
    experience: z.string(),
    evidence: z.array(evidenceSchema).default([]),
    resources: z.array(evidenceSchema).default([]),
    lastUpdated: z.string(),
    isNew: z.boolean().default(false),
    history: z
      .array(
        z.object({
          date: z.string(),
          ring: z.enum(['adopt', 'trial', 'assess', 'caution']),
          note: z.string(),
        }),
      )
      .default([]),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { technologies };
