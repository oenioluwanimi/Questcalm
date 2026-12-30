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
    title: 'When several things press at once',
    body: 'Worry about work or money, a loss you have not had time to grieve, tension at home. When everything arrives together, it is hard to think clearly or to know where to start. This is often when people first get in touch.',
  },
  {
    label: 'Awareness',
    title: 'Room to slow down and notice',
    body: 'Early sessions give you time to talk without being rushed or judged. Your counsellor helps you sort out what is happening, what matters most to you, and what you would like to change.',
  },
  {
    label: 'Understanding',
    title: 'Seeing how things connect',
    body: 'Over time, patterns become clearer: why some situations hit harder than others, how past experiences shape present reactions, and which ways of coping help or hold you back. Understanding does not remove what is difficult, but it gives you more choice in how you respond.',
  },
  {
    label: 'Connection',
    title: 'Steadier ground, and people to lean on',
    body: 'Counselling will not make life free of difficulty. The aim is practical: ways of coping you trust, relationships that feel more secure, and a clearer sense of yourself when things are hard.',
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
    body: 'Sessions are confidential, unhurried and free of judgement. You can speak honestly about what is on your mind, in your own words and at your own pace.',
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
