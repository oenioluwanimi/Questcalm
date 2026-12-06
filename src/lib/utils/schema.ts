/**
 * Structured data (JSON-LD) builders. Only confirmed facts are emitted —
 * optional fields (address, phone, email, sameAs) appear only once configured
 * in src/config/site.ts.
 */
import { site } from '@/config/site';
import { therapist } from '@/data/therapist';
import type { FaqItem } from '@/data/faq';
import { absoluteUrl } from './format';

type Json = Record<string, unknown>;

const compact = (obj: Json): Json =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0)),
  );

export const ids = (base: string) => ({
  organisation: `${base}#organisation`,
  website: `${base}#website`,
  therapist: `${base}meet-the-therapist#person`,
});

export function organisationSchema(siteUrl: string): Json {
  const id = ids(siteUrl);
  const { contact, address } = site;
  return compact({
    '@type': 'ProfessionalService',
    '@id': id.organisation,
    name: site.name,
    description: site.description,
    url: siteUrl,
    logo: absoluteUrl('/favicon.svg', siteUrl),
    image: absoluteUrl(site.defaultOgImage, siteUrl),
    email: contact.email,
    telephone: contact.phone,
    openingHours: contact.hours,
    address: address ? { '@type': 'PostalAddress', ...address } : null,
    areaServed: site.areaServed.map((name) => ({ '@type': 'Place', name })),
    sameAs: site.social.map((s) => s.href),
    employee: { '@id': id.therapist },
    knowsAbout: [
      'Counselling',
      'Addiction recovery',
      'Trauma therapy',
      'Grief counselling',
      'Mental health support',
      'Anxiety',
      'Depression',
      'Stress management',
      'Anger management',
      'Relationship counselling',
      'Family counselling',
      'Self-esteem',
      'Resilience',
      'Mental health promotion',
    ],
  });
}

export function websiteSchema(siteUrl: string): Json {
  return {
    '@type': 'WebSite',
    '@id': ids(siteUrl).website,
    url: siteUrl,
    name: site.name,
    inLanguage: site.lang,
    publisher: { '@id': ids(siteUrl).organisation },
  };
}

export function therapistSchema(siteUrl: string, imageUrl?: string): Json {
  return compact({
    '@type': 'Person',
    '@id': ids(siteUrl).therapist,
    name: therapist.name,
    jobTitle: therapist.role,
    description: therapist.summary,
    image: imageUrl,
    url: absoluteUrl('/meet-the-therapist', siteUrl),
    worksFor: { '@id': ids(siteUrl).organisation },
    memberOf: {
      '@type': 'Organization',
      name: therapist.membership.name,
      alternateName: therapist.membership.abbreviation,
    },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      name: therapist.credential,
    },
    knowsAbout: [...therapist.specialisms],
  });
}

export function serviceSchema(
  siteUrl: string,
  opts: { name: string; description: string; path: string; category?: string; image?: string },
): Json {
  return compact({
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    serviceType: opts.category,
    image: opts.image,
    url: absoluteUrl(opts.path, siteUrl),
    provider: { '@id': ids(siteUrl).organisation },
    areaServed: site.areaServed.map((name) => ({ '@type': 'Place', name })),
  });
}

export function articleSchema(
  siteUrl: string,
  opts: {
    title: string;
    description: string;
    path: string;
    published: Date;
    modified?: Date;
    image?: string;
    section?: string;
    citations?: string[];
  },
): Json {
  return compact({
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: absoluteUrl(opts.path, siteUrl),
    datePublished: opts.published.toISOString(),
    dateModified: (opts.modified ?? opts.published).toISOString(),
    author: { '@id': ids(siteUrl).organisation },
    publisher: { '@id': ids(siteUrl).organisation },
    image: opts.image,
    articleSection: opts.section,
    citation: opts.citations?.length ? opts.citations : undefined,
    inLanguage: site.lang,
  });
}

export function faqSchema(items: FaqItem[]): Json {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export interface Crumb {
  label: string;
  href: string;
}

export function breadcrumbSchema(siteUrl: string, crumbs: Crumb[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: absoluteUrl(c.href, siteUrl),
    })),
  };
}
