/**
 * "Discover Yourself": an educational temperament reflection.
 *
 * ORIGINAL CONTENT. The statements, scale, scoring and profiles below were
 * written independently for Quest Calm. They do not reproduce the OSPP Four
 * Temperaments Test (O4TS) by Open Psychometrics, which is licensed CC BY-NC-SA 4.0
 * (non-commercial) and is linked to, with attribution, on the page instead.
 *
 * This is a reflection tool for education and self-understanding. It is NOT a
 * clinically validated psychological assessment and must never be described
 * as one. The four temperaments come from ancient Greek medicine and are not
 * part of modern psychological science.
 *
 * REVIEW: stays 'pending' until the lead therapist has reviewed every statement
 * and profile. While pending, the page carries a visible "preview" notice, is
 * marked noindex and is left out of the sitemap. Set to 'approved' after review.
 *
 * PRIVACY: answers are scored in the visitor's browser, held only in memory,
 * and are never stored, sent or tracked.
 */

export const temperamentReview: 'pending' | 'approved' = 'pending';

export const temperamentIds = ['sanguine', 'choleric', 'melancholic', 'phlegmatic'] as const;
export type TemperamentId = (typeof temperamentIds)[number];

export interface Statement {
  id: string;
  text: string;
  temperament: TemperamentId;
}

/** Five statements per temperament, interleaved so no theme clusters together. */
export const statements: Statement[] = [
  { id: 's1', temperament: 'sanguine', text: 'I feel energised after spending time with a lively group of people.' },
  { id: 'c1', temperament: 'choleric', text: 'I like to take the lead when a decision needs to be made.' },
  { id: 'm1', temperament: 'melancholic', text: 'I think things through carefully before I act.' },
  { id: 'p1', temperament: 'phlegmatic', text: 'People often describe me as calm and easy-going.' },
  { id: 's2', temperament: 'sanguine', text: 'I tend to share my feelings openly and quickly.' },
  { id: 'c2', temperament: 'choleric', text: 'I feel most alive when I am working towards a clear goal.' },
  { id: 'm2', temperament: 'melancholic', text: 'I notice small details that other people often miss.' },
  { id: 'p2', temperament: 'phlegmatic', text: 'I would rather keep the peace than win an argument.' },
  { id: 's3', temperament: 'sanguine', text: 'I can usually find something hopeful, even on a difficult day.' },
  { id: 'c3', temperament: 'choleric', text: 'I say what I think, even when it might not be popular.' },
  { id: 'm3', temperament: 'melancholic', text: 'I feel things deeply and can carry them with me for a long time.' },
  { id: 'p3', temperament: 'phlegmatic', text: 'I am a patient listener when someone needs to talk.' },
  { id: 's4', temperament: 'sanguine', text: 'I enjoy trying new things on the spur of the moment.' },
  { id: 'c4', temperament: 'choleric', text: 'I become impatient when things move more slowly than I would like.' },
  { id: 'm4', temperament: 'melancholic', text: 'I hold myself to high standards in almost everything I do.' },
  { id: 'p4', temperament: 'phlegmatic', text: 'I prefer a steady routine to constant change.' },
  { id: 's5', temperament: 'sanguine', text: 'I often bring humour into a room to lift the mood.' },
  { id: 'c5', temperament: 'choleric', text: 'Challenges tend to make me more determined, not less.' },
  { id: 'm5', temperament: 'melancholic', text: 'I need quiet time alone to reflect and recharge.' },
  { id: 'p5', temperament: 'phlegmatic', text: 'It takes a great deal for me to lose my temper.' },
];

/** A five-point scale. Each answer scores its index: 0 to 4 points. */
export const scale = [
  { value: 0, label: 'Not like me' },
  { value: 1, label: 'A little like me' },
  { value: 2, label: 'Somewhat like me' },
  { value: 3, label: 'Quite like me' },
  { value: 4, label: 'Very like me' },
] as const;

export const maxPerTemperament = 5 * 4;

/** Two tendencies within this many points of each other are presented as a blend. */
export const blendThreshold = 2;

export interface TemperamentProfile {
  id: TemperamentId;
  name: string;
  /** A gentle, non-labelling short description. */
  essence: string;
  summary: string;
  strengths: string[];
  growth: string[];
  emotional: string;
  communication: string;
  reflections: string[];
  practices: string[];
  /** Slugs, validated at build time against the content collections. */
  insights: string[];
  services: string[];
}

export const profiles: Record<TemperamentId, TemperamentProfile> = {
  sanguine: {
    id: 'sanguine',
    name: 'Sanguine',
    essence: 'Warm, expressive and drawn to people',
    summary:
      'A sanguine tendency often shows up as warmth, curiosity and an easy openness with others. You may find energy in connection, bring lightness to difficult moments and move quickly towards whatever feels alive.',
    strengths: ['Makes others feel welcome', 'Optimistic and encouraging', 'Adaptable and spontaneous', 'Brings humour and energy'],
    growth: [
      'Following through when the initial excitement fades',
      'Making room for heavier feelings rather than moving past them',
      'Protecting time for rest and reflection',
    ],
    emotional:
      'Feelings may arrive quickly and pass quickly. You might recover from setbacks with real resilience, yet sometimes skip over sadness or worry that would benefit from a little more attention.',
    communication:
      'Likely expressive, animated and story-led. You may connect easily with others; it can help to pause and check that quieter voices have room to speak.',
    reflections: [
      'Which feelings do I find easiest to share, and which do I tend to brush past?',
      'Where in my life would a little more steadiness help me flourish?',
      'Who gives me energy, and who do I give mine to?',
    ],
    practices: [
      'Choose one commitment this week and see it through to the end, gently.',
      'At the end of each day, write one line about a feeling you noticed but did not voice.',
      'Schedule an unhurried hour with no plans and notice what arises.',
    ],
    insights: ['understanding-emotional-triggers', 'building-emotional-resilience'],
    services: ['self-esteem-personal-growth', 'mental-health-support'],
  },
  choleric: {
    id: 'choleric',
    name: 'Choleric',
    essence: 'Driven, decisive and purposeful',
    summary:
      'A choleric tendency often shows up as determination, clarity and a readiness to lead. You may be energised by goals and challenges, and you are likely to be someone others rely on to get things moving.',
    strengths: ['Decisive under pressure', 'Goal-focused and resourceful', 'Honest and direct', 'Protective of people and causes'],
    growth: [
      'Practising patience when others need more time',
      'Noticing stress in the body before it becomes frustration',
      'Letting others lead, and resting without guilt',
    ],
    emotional:
      'Strong feelings may be expressed as urgency or irritation, especially when progress stalls. Underneath, there is often deep care and a wish to make things right.',
    communication:
      'Likely clear, brief and solution-focused. Directness is a gift; it can help to pair it with curiosity, asking “What do you need?” before offering answers.',
    reflections: [
      'What am I really protecting when I feel impatient?',
      'How does my body tell me I am pushing too hard?',
      'Where could I let someone else carry part of the load?',
    ],
    practices: [
      'Before responding in a tense moment, take three slow breaths and name what you feel.',
      'Each week, plan one block of genuine rest and treat it as non-negotiable.',
      'In your next conversation, ask two questions before sharing your view.',
    ],
    insights: ['healthy-ways-to-manage-stress', 'understanding-emotional-triggers'],
    services: ['anger-emotional-regulation', 'stress-management'],
  },
  melancholic: {
    id: 'melancholic',
    name: 'Melancholic',
    essence: 'Thoughtful, deep-feeling and conscientious',
    summary:
      'A melancholic tendency often shows up as depth, care and an eye for meaning and detail. You may think carefully, feel deeply and hold high standards, bringing real thoughtfulness to your relationships and work.',
    strengths: ['Thoughtful and reflective', 'Attentive to detail and quality', 'Loyal and deeply caring', 'Creative and perceptive'],
    growth: [
      'Being as kind to yourself as you are to others',
      'Letting “good enough” be enough sometimes',
      'Sharing worries early instead of carrying them alone',
    ],
    emotional:
      'Feelings may run deep and linger. You might process experiences inwardly for a long time, which brings insight, and can also make it hard to set heavy things down.',
    communication:
      'Likely considered, precise and sincere. You may prefer depth to small talk; it can help to let others know when you need time to think before you reply.',
    reflections: [
      'What standard am I holding myself to that I would never hold a friend to?',
      'Which thoughts do I return to most often, and do they help me?',
      'Who could I trust with something I usually keep to myself?',
    ],
    practices: [
      'Notice one self-critical thought each day and rewrite it as a friend would.',
      'Finish one small task to a “good enough” standard and observe how it feels.',
      'Protect regular quiet time, and pair it with gentle movement outdoors.',
    ],
    insights: ['building-emotional-resilience', 'healthy-ways-to-manage-stress'],
    services: ['self-esteem-personal-growth', 'mental-health-support'],
  },
  phlegmatic: {
    id: 'phlegmatic',
    name: 'Phlegmatic',
    essence: 'Calm, steady and peace-making',
    summary:
      'A phlegmatic tendency often shows up as calm, patience and a steadying presence. You may be the person others turn to when life feels unsettled, valuing harmony, consistency and kindness.',
    strengths: ['Calm in difficult moments', 'Patient, accepting listener', 'Dependable and consistent', 'Brings people together'],
    growth: [
      'Voicing your own needs and opinions, even when it feels uncomfortable',
      'Welcoming healthy change rather than waiting it out',
      'Noticing when keeping the peace costs you too much',
    ],
    emotional:
      'Feelings may be held quietly and steadily. This brings real stability, though frustration or sadness can sometimes go unspoken until it has built up.',
    communication:
      'Likely gentle, attentive and diplomatic. Your listening is a gift; it can help to practise saying “Here is what I think” as clearly as you invite others to speak.',
    reflections: [
      'When did I last say yes when I meant no?',
      'What would I ask for if I knew it would be welcomed?',
      'Which small change have I been postponing, and why?',
    ],
    practices: [
      'Share one honest preference each day, however small.',
      'Choose one area of life for a gentle, deliberate change this month.',
      'Before agreeing to a request, pause and ask yourself what you need.',
    ],
    insights: ['faith-family-and-asking-for-help', 'what-to-expect-from-your-first-therapy-session'],
    services: ['relationship-family-counselling', 'self-esteem-personal-growth'],
  },
};

export const externalTest = {
  title: 'OSPP Four Temperaments Test',
  publisher: 'Open Psychometrics',
  url: 'https://openpsychometrics.org/tests/O4TS/',
  licence: 'CC BY-NC-SA 4.0',
} as const;
