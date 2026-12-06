import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { serviceCategoryIds } from './data/serviceCategories';
import { insightCategories } from './data/insightCategories';

/** Palette keys used by the generative "sigil" artwork (see src/lib/utils/organic.ts). */
const sigilTone = z.enum(['dusk', 'sage', 'clay', 'moss', 'dawn', 'mist']);

/** A key from src/data/photos.ts — validated when the page renders. */
const photoKey = z.string();

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    /** Short label for navigation and indexes. */
    shortTitle: z.string(),
    order: z.number().int(),
    /** Area of practice the service is grouped under (src/data/serviceCategories.ts). */
    category: z.enum(serviceCategoryIds),
    format: z.enum(['Individual support', 'Couples & families', 'Workshops', 'Training', 'Talks & events', 'Assessment']),
    /** One-sentence promise shown in indexes. */
    summary: z.string(),
    /** Large opening statement on the service page. */
    lede: z.string(),
    seoTitle: z.string().max(70),
    seoDescription: z.string().max(170),
    whoFor: z.array(z.string()).min(2),
    expect: z
      .array(z.object({ title: z.string(), body: z.string() }))
      .min(2),
    image: photoKey,
    tone: sigilTone,
    seed: z.number().int(),
  }),
});

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    category: z.enum(insightCategories),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.string().default('Quest Calm editorial team'),
    /**
     * Professional review status. Articles stay "pending" until the lead
     * therapist has reviewed them; pending articles carry a visible notice.
     */
    review: z.enum(['pending', 'approved']).default('pending'),
    /** Service slugs this article relates to, for internal linking. */
    relatedServices: z.array(z.string()).default([]),
    cover: photoKey,
    /** Credible external sources consulted, listed at the end of the article. */
    sources: z
      .array(z.object({ title: z.string(), publisher: z.string(), url: z.url() }))
      .default([]),
    tone: sigilTone,
    seed: z.number().int(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { services, insights };
