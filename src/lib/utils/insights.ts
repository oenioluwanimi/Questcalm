import { getCollection, type CollectionEntry } from 'astro:content';

export type Insight = CollectionEntry<'insights'>;

/** Published insights, newest first. Drafts are excluded from production builds. */
export async function getPublishedInsights(): Promise<Insight[]> {
  const entries = await getCollection('insights', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}
