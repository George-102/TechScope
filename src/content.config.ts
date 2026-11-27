import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { technologySchema } from './lib/technology-schema';

const technologies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/technologies' }),
  schema: technologySchema,
});

export const collections = { technologies };
