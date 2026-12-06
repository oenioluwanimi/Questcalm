/**
 * Central, typed site configuration.
 *
 * Everything that varies per deployment, or that still needs confirming by
 * Quest Calm Therapy, lives here. Unconfirmed values are `null` on purpose:
 * components render them only when they exist, so the site never displays
 * invented contact details, addresses or opening hours.
 */

export interface ContactDetails {
  email: string | null;
  phone: string | null;
  /** WhatsApp number in international format, digits only (e.g. 2348000000000). */
  whatsapp: string | null;
  hours: string | null;
}

export interface PostalAddress {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode?: string;
  addressCountry: string;
}

export interface NavItem {
  label: string;
  href: string;
}

const env = import.meta.env;

export const site = {
  name: 'Quest Calm Therapy',
  shortName: 'Quest Calm',
  tagline: 'Counselling & therapy for healing and calm',
  description:
    'Compassionate, confidential counselling for anxiety, depression, stress, trauma, grief, addiction and relationships — led by Certified Professional Counselor Mojisola Adebimpe Oladele.',
  locale: 'en_GB',
  lang: 'en-GB',

  /** Contact details — TO CONFIRM with Quest Calm Therapy before launch. */
  contact: {
    email: null,
    phone: null,
    whatsapp: null,
    hours: null,
  } satisfies ContactDetails as ContactDetails,

  /**
   * Physical practice address for local SEO (LocalBusiness structured data,
   * contact page). Leave `null` until a confirmed location exists.
   */
  address: null as PostalAddress | null,

  /** Confirmed service areas, e.g. ['Lagos', 'Online']. Empty until confirmed. */
  areaServed: [] as string[],

  /** Social profiles (full URLs). Used in the footer and as `sameAs` in structured data. */
  social: [] as { label: string; href: string }[],

  integrations: {
    /** JSON POST endpoint for the enquiry form. Empty → form shows an honest "not connected" state. */
    formEndpoint: (env.PUBLIC_FORM_ENDPOINT as string | undefined) || '',
    searchConsoleVerification: (env.PUBLIC_GSC_VERIFICATION as string | undefined) || '',
    /** Plausible domain. Empty → no analytics script is loaded. */
    analyticsDomain: (env.PUBLIC_ANALYTICS_DOMAIN as string | undefined) || '',
  },

  nav: [
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Therapist', href: '/meet-the-therapist' },
    { label: 'Insights', href: '/insights' },
    { label: 'Discover', href: '/discover-yourself' },
    { label: 'Breathe', href: '/a-moment-of-calm' },
  ] satisfies NavItem[] as NavItem[],

  cta: { label: 'Book a consultation', href: '/contact' } as NavItem,

  defaultOgImage: '/og/quest-calm.jpg',
} as const;

export type Site = typeof site;
