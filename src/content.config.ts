import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const itinerary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/itinerary' }),
  schema: z.object({
    day: z.number().int().min(1).max(7),
    dayCode: z.string(),
    region: z.enum(['hanoi', 'danang']),
    regionLabel: z.string(),
    title: z.string(),
    location: z.string(),
    summary: z.string(),
    meals: z.string(),
    transfer: z.string(),
    stay: z.string(),
    albumSlug: z.string().optional(),
    coverImage: z.string().optional(),
    coverAlt: z.string().optional(),
    schedule: z.array(
      z.object({
        time: z.string(),
        activity: z.string(),
      })
    ),
  }),
});

const albums = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/albums' }),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    subtitle: z.string(),
    region: z.enum(['hanoi', 'danang']),
    regionLabel: z.string(),
    daysCovered: z.string(),
    location: z.string(),
    cameraNotes: z.string(),
    coverImage: z.string(),
    coverAlt: z.string(),
    photos: z.array(
      z.object({
        id: z.string(),
        src: z.string(),
        alt: z.string(),
        title: z.string(),
        caption: z.string(),
        location: z.string(),
        timeOfDay: z.string(),
        dayLabel: z.string(),
        featured: z.boolean().optional(),
      })
    ),
  }),
});

export const collections = { itinerary, albums };
