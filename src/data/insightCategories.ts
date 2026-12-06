/** Editorial sections of the resource centre, in display order. */
export const insightCategories = [
  'Emotional wellness',
  'Starting therapy',
  'Grief & loss',
  'Recovery',
  'Resilience',
  'Personal growth',
] as const;

export type InsightCategory = (typeof insightCategories)[number];
