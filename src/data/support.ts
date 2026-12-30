/**
 * "What brings you here?" — gentle starting points that connect common
 * emotional experiences with relevant services and reading. This is a
 * discovery aid, not an assessment: nothing is scored or stored.
 */
import type { PhotoKey } from './photos';

export interface SupportPath {
  id: string;
  /** First-person phrase, as a visitor might say it. */
  feeling: string;
  /** A short, validating reflection. */
  reflection: string;
  photo: PhotoKey;
  /** Service slugs, most relevant first. */
  services: string[];
  /** Optional insight slug for further reading. */
  insight?: string;
}

export const supportPaths: SupportPath[] = [
  {
    id: 'overwhelmed',
    feeling: 'I feel overwhelmed',
    reflection:
      'When everything feels like too much, even small tasks can seem impossible. You don’t need to have it all worked out first. A calm, unhurried conversation can help you breathe, untangle what is weighing on you and find your footing again.',
    photo: 'blanketWindow',
    services: ['stress-management', 'mental-health-support', 'stress-resilience-workshops'],
    insight: 'healthy-ways-to-manage-stress',
  },
  {
    id: 'anxiety',
    feeling: 'I’m struggling with anxiety',
    reflection:
      'Worry that won’t switch off, a racing heart, sleepless nights: anxiety can be exhausting. You are not overreacting, and it is far more common than it feels. Together we can make sense of what your mind and body are telling you, and find steadier ways to respond.',
    photo: 'windowReading',
    services: ['anxiety-counselling', 'stress-management', 'mental-health-support'],
    insight: 'understanding-anxiety',
  },
  {
    id: 'low',
    feeling: 'Life feels heavy and grey',
    reflection:
      'When joy fades and getting through the day takes everything you have, it can be hard to imagine feeling differently. You deserve support now, not only when things become unbearable. Small steps, taken together, can help light return.',
    photo: 'manReading',
    services: ['depression-counselling', 'mental-health-support', 'assessment-and-referral'],
    insight: 'depression-is-more-than-sadness',
  },
  {
    id: 'loss',
    feeling: 'I’m living with a loss',
    reflection:
      'Grief has no timetable and no right way to be felt. The loss of someone you love, a relationship, a pregnancy or a part of your life all deserve time and room: to remember, to feel and slowly to find a way to carry it.',
    photo: 'generations',
    services: ['grief-counselling', 'trauma-therapy'],
    insight: 'there-is-no-right-way-to-grieve',
  },
  {
    id: 'patterns',
    feeling: 'I want to break unhealthy patterns',
    reflection:
      'Habits that once helped us cope can quietly begin to cost us. Wanting to change is a brave and hopeful place to start. Without shame or judgement, we can explore where these patterns come from, and practise new ways of living.',
    photo: 'menTalking',
    services: ['behavioural-challenges', 'addiction-recovery', 'anger-emotional-regulation'],
    insight: 'breaking-unhealthy-patterns',
  },
  {
    id: 'relationships',
    feeling: 'My relationships are strained',
    reflection:
      'Distance, conflict or silence with the people closest to us can be deeply painful. With a neutral person to help everyone listen and be heard, couples and families can begin to understand one another again.',
    photo: 'coupleConversation',
    services: ['relationship-family-counselling', 'anger-emotional-regulation', 'self-esteem-personal-growth'],
  },
  {
    id: 'myself',
    feeling: 'I want to understand myself better',
    reflection:
      'You don’t need to be in crisis to deserve support. Counselling can be a place for curiosity and growth: understanding your story, your strengths and what you want from life.',
    photo: 'journaling',
    services: ['self-esteem-personal-growth', 'mental-health-support'],
    insight: 'understanding-emotional-triggers',
  },
  {
    id: 'talk',
    feeling: 'I just need someone to talk to',
    reflection:
      'Sometimes what we need most is simply to be heard: fully, patiently and in confidence. You are welcome to come as you are, with whatever is on your mind. We can work out together what might help next.',
    photo: 'friendsConversation',
    services: ['mental-health-support', 'assessment-and-referral'],
    insight: 'what-to-expect-from-your-first-therapy-session',
  },
];
