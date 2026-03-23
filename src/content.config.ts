import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const materials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/materials' }),
  schema: z.object({
    name: z.string(),
    symbol: z.string(),
    category: z.string(),
    dataFile: z.string(),
  }),
});

export const collections = { materials };
