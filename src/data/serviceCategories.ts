/**
 * Areas of practice. Services declare a `category` in their frontmatter and
 * every index groups and filters by these, in this order.
 */
import type { PhotoKey } from './photos';

export const serviceCategoryIds = ['wellbeing', 'trauma-loss', 'recovery-change', 'relationships-growth', 'community'] as const;

export type ServiceCategoryId = (typeof serviceCategoryIds)[number];

export interface ServiceCategory {
  id: ServiceCategoryId;
  label: string;
  /** One gentle sentence describing the area. */
  description: string;
  photo: PhotoKey;
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'wellbeing',
    label: 'Emotional wellbeing',
    description: 'Support for anxiety, low mood, stress and the everyday weight of life, and help understanding what you need.',
    photo: 'womanSmilingRoom',
  },
  {
    id: 'trauma-loss',
    label: 'Trauma & loss',
    description: 'Steady, unhurried support to recover from what happened and to carry grief in your own way.',
    photo: 'manForest',
  },
  {
    id: 'recovery-change',
    label: 'Recovery & change',
    description: 'Compassionate, practical support for addiction, unhealthy patterns and difficult emotions such as anger.',
    photo: 'youngManPark',
  },
  {
    id: 'relationships-growth',
    label: 'Relationships & growth',
    description: 'Strengthening the bonds that matter and building a kinder, steadier relationship with yourself.',
    photo: 'coupleLaughing',
  },
  {
    id: 'community',
    label: 'Training & community',
    description: 'Workshops, talks and training that help churches, organisations and communities care for one another.',
    photo: 'friendsLaughing',
  },
];

export const categoryById = (id: ServiceCategoryId) => serviceCategories.find((c) => c.id === id)!;
