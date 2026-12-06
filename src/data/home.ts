/**
 * Editorial copy for the homepage narrative and the shared "approach" and
 * "expectations" sections. Kept as data so sections stay presentational.
 */

/** Words that drift through the "overwhelm" chapter before settling into stillness. */
export const overwhelmWords = [
  'Racing thoughts',
  'Loss',
  'Cravings',
  'Sleepless nights',
  'What if…',
  'Pressure',
  'Numb',
  'On edge',
  'Burnout',
  'Alone',
  'Grief',
  'Too much',
] as const;

export interface ApproachStep {
  title: string;
  kicker: string;
  body: string;
}

/** The Quest Calm approach — four movements from arrival to growth. */
export const approachSteps: ApproachStep[] = [
  {
    kicker: 'Arrive',
    title: 'A safe place to set things down',
    body: 'Counselling begins with feeling safe. Your sessions are confidential, unhurried and free of judgement — a room where you can speak honestly about what you are carrying.',
  },
  {
    kicker: 'Understand',
    title: 'Your story, truly heard',
    body: 'Together we gently explore what brought you here: the patterns, losses and pressures shaping how you feel. Understanding comes first, so that support fits your life — not a template.',
  },
  {
    kicker: 'Restore',
    title: 'Steadiness, one step at a time',
    body: 'We work collaboratively, at a pace that feels right for you, building practical ways to cope with stress, cravings, grief or painful memories as they arise.',
  },
  {
    kicker: 'Grow',
    title: 'Rediscovering who you are',
    body: 'Healing is not only about relief. Through self-discovery and personal growth, counselling can help you reconnect with your strengths, your values and a calmer sense of self.',
  },
];

export interface Expectation {
  title: string;
  body: string;
}

/** What clients can expect from counselling — ethical commitments, not outcomes. */
export const expectations: Expectation[] = [
  {
    title: 'Confidentiality',
    body: 'What you share stays between you and your counsellor, within the ethical and legal limits that will be explained to you clearly at the start.',
  },
  {
    title: 'Without judgement',
    body: 'Whatever you are facing — anxiety, low mood, addiction, trauma, grief or simply feeling overwhelmed — you will be met with respect and compassion.',
  },
  {
    title: 'At your pace',
    body: 'There is no rush to tell everything at once. You decide what to share and when.',
  },
  {
    title: 'A real collaboration',
    body: 'Your goals guide the work. Sessions are a partnership, and you are always welcome to ask questions about the process.',
  },
  {
    title: 'For every age and stage',
    body: 'Quest Calm supports individuals of all ages on their journey towards emotional wellbeing.',
  },
];
