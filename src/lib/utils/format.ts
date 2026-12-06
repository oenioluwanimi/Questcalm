/** Presentation helpers shared across pages. */

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const formatDate = (date: Date) => dateFormatter.format(date);

/** Estimated reading time in minutes (≈ 220 wpm for reflective reading). */
export function readingTime(text: string | undefined): number {
  const words = (text ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Absolute URL helper for metadata that must not be relative (OG, JSON-LD). */
export const absoluteUrl = (path: string, site: URL | string | undefined) =>
  new URL(path, site ?? 'https://questcalm.example').toString();
