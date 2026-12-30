/**
 * Editorial copy for the homepage narrative and the shared "approach" and
 * "expectations" sections. Kept as data so sections stay presentational.
 */

export interface MindChapter {
  /** Short label for the chapter rail. */
  label: string;
  title: string;
  body: string;
}

/**
 * The four chapters that accompany the signature mind form. Each one names
 * what the form is doing and what that means in counselling. The last one
 * is careful not to promise a life without difficulty.
 */
export const mindChapters: MindChapter[] = [
  {
    label: 'Complexity',
    title: 'A mind holds a great deal at once.',
    body: 'Worry, memory, responsibility, faith, family, the things said and the things left unsaid. When everything moves together, it can be hard to tell one thread from another, or to know where to begin.',
  },
  {
    label: 'Awareness',
    title: 'Naming a thread loosens the knot.',
    body: 'Counselling starts with noticing. Together we slow things down enough to see what is really there: the patterns, the triggers, the feelings that keep returning.',
  },
  {
    label: 'Understanding',
    title: 'Patterns begin to make sense.',
    body: 'With time, the connections become clearer. Why a reaction feels so strong, where a habit began, what your body has been trying to tell you. Understanding does not erase what is hard, but it changes how you can respond to it.',
  },
  {
    label: 'Integration',
    title: 'Nothing has to be cut away. It holds together differently.',
    body: 'The aim is not a life without difficulty. It is steadier footing: ways of coping that you trust, relationships you can lean on, and a clearer sense of who you are when things are hard.',
  },
];

export interface ApproachStep {
  title: string;
  kicker: string;
  body: string;
}

/** How counselling at Quest Calm unfolds, from the first session onwards. */
export const approachSteps: ApproachStep[] = [
  {
    kicker: 'Arrive',
    title: 'Somewhere to set things down',
    body: 'Sessions are confidential, unhurried and free of judgement. You can speak honestly about what you are carrying, in your own words and at your own pace.',
  },
  {
    kicker: 'Understand',
    title: 'Your story, properly heard',
    body: 'We look together at what brought you here: the patterns, losses and pressures shaping how you feel. Understanding comes first, so that the support fits your life rather than a template.',
  },
  {
    kicker: 'Steady',
    title: 'Practical ways to cope',
    body: 'We work collaboratively, building ways to manage stress, cravings, grief or painful memories as they arise, and testing what helps between sessions.',
  },
  {
    kicker: 'Grow',
    title: 'Knowing yourself better',
    body: 'Relief matters, and so does what comes after it. Counselling can help you reconnect with your strengths and values, and with a calmer sense of who you are.',
  },
];

export interface Expectation {
  title: string;
  body: string;
}

/** What clients can expect from counselling: ethical commitments, not outcomes. */
export const expectations: Expectation[] = [
  {
    title: 'Confidentiality',
    body: 'What you share stays between you and your counsellor, within ethical and legal limits that are explained clearly in your first session.',
  },
  {
    title: 'No judgement',
    body: 'Anxiety, low mood, addiction, trauma, grief or simply feeling overwhelmed: whatever you bring, you will be met with respect.',
  },
  {
    title: 'Your pace',
    body: 'There is no need to tell everything at once. You decide what to share, and when.',
  },
  {
    title: 'A collaboration',
    body: 'Your goals guide the work. You are always welcome to ask how the process works and why.',
  },
  {
    title: 'Every age and stage',
    body: 'Quest Calm supports people of all ages, as well as couples and families.',
  },
];
