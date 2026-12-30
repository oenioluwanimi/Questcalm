/**
 * Licensed editorial photography — the image attribution and licensing record.
 *
 * Source:  Pexels (https://www.pexels.com). Every photo page was checked and
 *          shows "Free to use" under the Pexels License
 *          (https://www.pexels.com/license/): commercial use and modification
 *          permitted, attribution not required (given anyway on /photo-credits).
 * Limits:  identifiable people may not appear in a bad light or in a way that is
 *          offensive; no implied endorsement; no resale of unaltered copies.
 *          Pexels does not supply or guarantee model releases.
 * Edits:   see `photoEdits` below. Faces and skin are never retouched.
 *
 * The people pictured are models or members of the public photographed by the
 * credited photographers. They are NOT Quest Calm clients or staff, and copy
 * must never imply otherwise. The only real Quest Calm person on the site is
 * the lead therapist (see src/data/therapist.ts), whose portrait is separate.
 */
import type { ImageMetadata } from 'astro';

import manDeepThought from '@/assets/photos/man-deep-thought-window.jpg';
import manThinking from '@/assets/photos/man-thinking-hands.jpg';
import womanEyesClosed from '@/assets/photos/woman-eyes-closed-bauchi.jpg';
import womanWindowLight from '@/assets/photos/woman-window-light.jpg';
import womenCoffee from '@/assets/photos/women-coffee-conversation.jpg';
import womenKitchen from '@/assets/photos/women-talking-kitchen.jpg';
import armchairSunlight from '@/assets/photos/armchair-sunlight.jpg';
import bibleStudy from '@/assets/photos/bible-study-pair.jpg';
import blanketWindow from '@/assets/photos/woman-blanket-window.jpg';
import coupleConversation from '@/assets/photos/couple-conversation-sofa.jpg';
import coupleLaughing from '@/assets/photos/couple-laughing-home.jpg';
import elderPortrait from '@/assets/photos/elder-portrait-kano.jpg';
import familyPicnic from '@/assets/photos/family-in-the-park.jpg';
import friendsConversation from '@/assets/photos/friends-conversation-lagos.jpg';
import friendsLaughing from '@/assets/photos/friends-laughing-abuja.jpg';
import generations from '@/assets/photos/four-generations-african-women.jpg';
import grandmotherChild from '@/assets/photos/grandmother-and-child.jpg';
import headwrapWindow from '@/assets/photos/woman-headwrap-window.jpg';
import journaling from '@/assets/photos/woman-journaling.jpg';
import manForest from '@/assets/photos/man-forest-calm.jpg';
import manReading from '@/assets/photos/man-reading-armchair.jpg';
import manSmiling from '@/assets/photos/man-smiling-dreadlocks.jpg';
import menTalking from '@/assets/photos/two-men-talking-outdoors.jpg';
import pathWalk from '@/assets/photos/woman-walking-grass-path.jpg';
import reflectionPark from '@/assets/photos/woman-diary-park.jpg';
import windowReading from '@/assets/photos/woman-reading-window.jpg';
import womanLaughingSun from '@/assets/photos/woman-laughing-nsukka.jpg';
import womanTeaSofa from '@/assets/photos/woman-tea-sofa.jpg';
import womenOutdoors from '@/assets/photos/women-outdoors-abuja.jpg';
import workshopAudience from '@/assets/photos/workshop-audience.jpg';
import youngManPark from '@/assets/photos/man-reading-park.jpg';

export interface Photo {
  src: ImageMetadata;
  alt: string;
  /** CSS object-position — keeps faces in frame across crops. */
  focus: string;
  photographer: string;
  profile: string;
  /** The original photo page. */
  sourceUrl: string;
  location?: string;
}

export const photoLicence = { name: 'Pexels License', url: 'https://www.pexels.com/license/' } as const;

/** Applied uniformly to every photo (scripted with sharp) so the set reads as one campaign. */
export const photoEdits =
  'Resized to at most 2000px; a gentle, uniform grade towards the brand palette (a faint teal in the shadows, faint warmth in the highlights, a soft matte black point); saturation reduced slightly on the most vivid images; a mid-tone lift on darker images; light output sharpening. No retouching of faces or skin, no compositing.';

const pexels = (slug: string, id: number) => `https://www.pexels.com/photo/${slug}-${id}/`;
const profile = (handle: string) => `https://www.pexels.com/@${handle}/`;

export const photos = {
  womenKitchen: {
    src: womenKitchen,
    alt: 'Two women talk in a bright kitchen, one listening with a warm, attentive expression',
    focus: '62% 30%',
    photographer: 'PNW Production',
    profile: profile('pnw-prod'),
    sourceUrl: pexels('women-talking-to-each-other-in-the-kitchen', 8091150),
  },
  womenCoffee: {
    src: womenCoffee,
    alt: 'A woman in a pink jumper smiles as she talks with a friend over mugs of coffee at a kitchen table',
    focus: '30% 40%',
    photographer: 'Thirdman',
    profile: profile('thirdman'),
    sourceUrl: pexels('women-having-a-conversation', 7659464),
  },
  manDeepThought: {
    src: manDeepThought,
    alt: 'A man in a dark cardigan looks out of a bright window, quiet and thoughtful',
    focus: '45% 30%',
    photographer: 'August de Richelieu',
    profile: profile('august-de-richelieu'),
    sourceUrl: pexels('a-man-in-deep-thoughts', 7428872),
  },
  manThinking: {
    src: manThinking,
    alt: 'A man in a white shirt rests his chin on his clasped hands, looking into the distance',
    focus: '50% 30%',
    photographer: 'August de Richelieu',
    profile: profile('august-de-richelieu'),
    sourceUrl: pexels('a-man-thinking', 7428308),
  },
  womanWindowLight: {
    src: womanWindowLight,
    alt: 'A woman stands beside a sheer curtain in soft daylight, her hand resting on the window',
    focus: '40% 35%',
    photographer: 'Iyke Ibeh',
    profile: profile('theiykeibeh'),
    sourceUrl: pexels('woman-standing-by-window', 17849108),
  },
  womanEyesClosed: {
    src: womanEyesClosed,
    alt: 'A woman with her eyes closed and a calm, settled expression',
    focus: '50% 40%',
    photographer: 'Bakarii_photography',
    profile: profile('bakarii_photography-2159420192'),
    sourceUrl: pexels('peaceful-portrait-of-woman-with-eyes-closed', 36322502),
    location: 'Bauchi, Nigeria',
  },
  headwrapWindow: {
    src: headwrapWindow,
    alt: 'A young woman in a patterned headwrap and green blouse looks down thoughtfully in soft window light',
    focus: '50% 30%',
    photographer: 'Darlene Alderson',
    profile: profile('darlene-alderson'),
    sourceUrl: pexels('woman-in-green-top-wearing-a-head-scarf', 7971218),
  },
  blanketWindow: {
    src: blanketWindow,
    alt: 'A woman sits on a wide windowsill wrapped in a dark blanket, quiet and absorbed, in pale daylight',
    focus: '62% 50%',
    photographer: 'Mikhail Nilov',
    profile: profile('mikhail-nilov'),
    sourceUrl: pexels('woman-in-white-long-sleeve-shirt-sitting-beside-glass-window', 6969940),
  },
  windowReading: {
    src: windowReading,
    alt: 'A woman with natural hair reads a book beside bright windows',
    focus: '50% 35%',
    photographer: 'Yaroslav Shuraev',
    profile: profile('yaroslav-shuraev'),
    sourceUrl: pexels('woman-in-red-long-sleeve-top-reading-a-book', 5084824),
  },
  manReading: {
    src: manReading,
    alt: 'A man in a white T-shirt reads in an armchair in front of wooden bookshelves',
    focus: '50% 55%',
    photographer: 'Tima Miroshnichenko',
    profile: profile('tima-miroshnichenko'),
    sourceUrl: pexels('a-man-in-white-shirt-sitting-on-a-sofa-chair-while-reading-a-book', 6322857),
  },
  journaling: {
    src: journaling,
    alt: 'Seen over her shoulder, a woman with braids writes in a journal at home',
    focus: '65% 50%',
    photographer: 'Roman Odintsov',
    profile: profile('roman-odintsov'),
    sourceUrl: pexels('a-woman-holding-a-notebook', 11025214),
  },
  generations: {
    src: generations,
    alt: 'Four generations of African women in profile, from a young girl to her great-grandmother',
    focus: '40% 50%',
    photographer: 'Abubakar Mamman',
    profile: profile('abubakar-mamman-2148132108'),
    sourceUrl: pexels('generational-portrait-of-african-women', 36409051),
  },
  menTalking: {
    src: menTalking,
    alt: 'Two men in matching striped tunics stand talking in a green garden',
    focus: '50% 35%',
    photographer: 'Darkside Photography',
    profile: profile('darkside-photography-1243587808'),
    sourceUrl: pexels('two-men-in-striped-traditional-attire-outdoors', 38355138),
  },
  coupleConversation: {
    src: coupleConversation,
    alt: 'A couple talk on a sofa; she holds a cup of coffee and smiles as he speaks',
    focus: '50% 30%',
    photographer: 'Andres Ayrton',
    profile: profile('andres-ayrton'),
    sourceUrl: pexels('black-girlfriend-with-cup-of-coffee-listening-boyfriend', 6578774),
  },
  friendsConversation: {
    src: friendsConversation,
    alt: 'Two friends laugh and talk on a white sofa at home',
    focus: '50% 45%',
    photographer: 'Ninthgrid',
    profile: profile('ninthgrid-2149521550'),
    sourceUrl: pexels('joyful-conversation-between-friends-at-home', 30688913),
    location: 'Lagos, Nigeria',
  },
  womanTeaSofa: {
    src: womanTeaSofa,
    alt: 'A woman in a grey hoodie sits cross-legged on a sofa, holding a warm drink in both hands',
    focus: '52% 40%',
    photographer: 'Vlada Karpovich',
    profile: profile('vlada-karpovich'),
    sourceUrl: pexels('woman-in-gray-jacket-holding-cup-of-tea', 6802974),
  },
  manForest: {
    src: manForest,
    alt: 'A man in a cap stands quietly among green trees, looking into the distance',
    focus: '35% 45%',
    photographer: 'zeck',
    profile: profile('zeck'),
    sourceUrl: pexels('contemplative-man-in-peaceful-green-forest', 37143691),
  },
  youngManPark: {
    src: youngManPark,
    alt: 'A man in a cream sweater reads a book outdoors in a leafy park',
    focus: '65% 40%',
    photographer: 'nappy',
    profile: profile('nappy'),
    sourceUrl: pexels('selective-focos-photography-of-man-in-white-sweater-reading-book', 936133),
  },
  coupleLaughing: {
    src: coupleLaughing,
    alt: 'A couple laugh together over a takeaway meal at home',
    focus: '50% 35%',
    photographer: 'Polina Tankilevitch',
    profile: profile('polina-tankilevitch'),
    sourceUrl: pexels('a-couple-laughing-together', 6429490),
  },
  friendsLaughing: {
    src: friendsLaughing,
    alt: 'Three friends lie head to head on the ground, laughing together',
    focus: '50% 40%',
    photographer: 'Matilda Jacob',
    profile: profile('matilda-jacob-2151151510'),
    sourceUrl: pexels('joyful-african-women-relaxing-outdoors-together', 35767445),
    location: 'Abuja, Nigeria',
  },
  manSmiling: {
    src: manSmiling,
    alt: 'A young man with locs smiles broadly, eyes bright',
    focus: '50% 30%',
    photographer: 'PNW Production',
    profile: profile('pnw-prod'),
    sourceUrl: pexels('positive-black-man-with-dreadlocks', 7061992),
  },
  womanLaughingSun: {
    src: womanLaughingSun,
    alt: 'A woman laughs openly among green leaves and yellow flowers',
    focus: '45% 40%',
    photographer: 'Debby Okoye',
    profile: profile('debbyokoye'),
    sourceUrl: pexels('woman-in-black-sleeveless-shirt', 3776211),
    location: 'Nsukka, Nigeria',
  },
  workshopAudience: {
    src: workshopAudience,
    alt: 'An audience listens attentively during an indoor talk',
    focus: '50% 40%',
    photographer: 'Matheus Bertelli',
    profile: profile('bertellifotografia'),
    sourceUrl: pexels('diverse-audience-engaged-in-indoor-workshop', 33714912),
  },
  womenOutdoors: {
    src: womenOutdoors,
    alt: 'Four women in colourful headscarves smile together around a table in a garden',
    focus: '45% 45%',
    photographer: 'Muhammad-Taha Ibrahim',
    profile: profile('planeteelevene'),
    sourceUrl: pexels('four-women-enjoying-outdoors-in-abuja-nigeria', 30410607),
    location: 'Abuja, Nigeria',
  },
  bibleStudy: {
    src: bibleStudy,
    alt: 'A woman and a man read the Bible together on a sofa, talking it through',
    focus: '55% 40%',
    photographer: 'Tima Miroshnichenko',
    profile: profile('tima-miroshnichenko'),
    sourceUrl: pexels('woman-in-blue-dress-shirt-sitting-beside-man-in-white-and-brown-plaid-button-up-shirt', 6860458),
  },
  pathWalk: {
    src: pathWalk,
    alt: 'A woman walks barefoot along a grassy path beneath an open sky',
    focus: '50% 27%',
    photographer: 'Aidi Tanndy',
    profile: profile('itanndy'),
    sourceUrl: pexels('photo-of-woman-walking-on-grass', 2399173),
  },
  familyPicnic: {
    src: familyPicnic,
    alt: 'Parents and their daughter sit together on the grass in a tree-lined park',
    focus: '50% 70%',
    photographer: 'Agung Pandit Wiguna',
    profile: profile('panditwiguna'),
    sourceUrl: pexels('family-sitting-on-grass-near-building', 1128316),
  },
  grandmotherChild: {
    src: grandmotherChild,
    alt: 'A smiling grandmother in a yellow scarf holds a young child close',
    focus: '50% 30%',
    photographer: 'Henri Dubuc',
    profile: profile('henri-dubuc-1576568644'),
    sourceUrl: pexels('a-woman-in-a-yellow-scarf-and-a-child', 27599431),
  },
  elderPortrait: {
    src: elderPortrait,
    alt: 'An older man in a knitted cap and white tunic meets the camera with a calm, steady gaze',
    focus: '50% 30%',
    photographer: 'Seun Adeniyi',
    profile: profile('seunadeniyi'),
    sourceUrl: pexels('a-portrait-of-a-bearded-man-wearing-a-black-bonnet', 14717208),
    location: 'Kano, Nigeria',
  },
  armchairSunlight: {
    src: armchairSunlight,
    alt: 'Late sunlight falls across a cream armchair beside tall curtains',
    focus: '60% 55%',
    photographer: 'Betül Aydın',
    profile: profile('betul-aydin-2149111436'),
    sourceUrl: pexels('cozy-sunlit-reading-nook-with-armchair', 34652531),
  },
  reflectionPark: {
    src: reflectionPark,
    alt: 'A young woman sits cross-legged with an open diary in a park, gazing upward',
    focus: '50% 40%',
    photographer: 'Charlotte May',
    profile: profile('charlotte-may'),
    sourceUrl: pexels('dreamy-black-student-with-diary-in-urban-park', 5965574),
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export const photoKeys = Object.keys(photos) as [PhotoKey, ...PhotoKey[]];

/** Resolve a photo key from content frontmatter, failing the build on typos. */
export function getPhoto(key: string): Photo {
  if (!(key in photos)) throw new Error(`Unknown photo key "${key}". Add it to src/data/photos.ts.`);
  return photos[key as PhotoKey];
}
