/**
 * Breathing patterns and timing logic for the Moment of Calm experience.
 * Pure functions — no DOM — so the engine is easy to reason about and test.
 */

export type PhaseKind = 'in' | 'hold-full' | 'out' | 'hold-empty';

export interface Phase {
  kind: PhaseKind;
  seconds: number;
}

export interface BreathPattern {
  id: string;
  name: string;
  rhythm: string;
  description: string;
  phases: Phase[];
}

export const phaseLabels: Record<PhaseKind, string> = {
  in: 'Breathe in',
  'hold-full': 'Hold gently',
  out: 'Breathe out',
  'hold-empty': 'Rest',
};

export const patterns: BreathPattern[] = [
  {
    id: 'soften',
    name: 'Soften',
    rhythm: '4 · 6',
    description: 'A longer out-breath to help the body slow down.',
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'out', seconds: 6 },
    ],
  },
  {
    id: 'balance',
    name: 'Balance',
    rhythm: '5 · 5',
    description: 'Even, unhurried breaths for a steady rhythm.',
    phases: [
      { kind: 'in', seconds: 5 },
      { kind: 'out', seconds: 5 },
    ],
  },
  {
    id: 'box',
    name: 'Square',
    rhythm: '4 · 4 · 4 · 4',
    description: 'Box breathing, with gentle pauses between each breath.',
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'hold-full', seconds: 4 },
      { kind: 'out', seconds: 4 },
      { kind: 'hold-empty', seconds: 4 },
    ],
  },
];

export const sessionLengths = [1, 3, 5] as const;

export const cycleSeconds = (p: BreathPattern) => p.phases.reduce((t, ph) => t + ph.seconds, 0);

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export interface BreathFrame {
  phaseIndex: number;
  phase: Phase;
  /** 0..1 progress through the current phase. */
  phaseProgress: number;
  /** Whole seconds remaining in the current phase (for the counter). */
  secondsLeft: number;
  /** 0 (empty) .. 1 (full) — drives the form's size. */
  fullness: number;
  cycle: number;
}

/** Where in the breathing cycle are we, `elapsed` seconds in? */
export function frameAt(pattern: BreathPattern, elapsed: number): BreathFrame {
  const total = cycleSeconds(pattern);
  const cycle = Math.floor(elapsed / total);
  let t = elapsed - cycle * total;
  let phaseIndex = 0;
  while (t >= pattern.phases[phaseIndex].seconds && phaseIndex < pattern.phases.length - 1) {
    t -= pattern.phases[phaseIndex].seconds;
    phaseIndex++;
  }
  const phase = pattern.phases[phaseIndex];
  const phaseProgress = Math.min(1, t / phase.seconds);
  const fullness =
    phase.kind === 'in'
      ? easeInOutSine(phaseProgress)
      : phase.kind === 'out'
        ? 1 - easeInOutSine(phaseProgress)
        : phase.kind === 'hold-full'
          ? 1
          : 0;
  return { phaseIndex, phase, phaseProgress, secondsLeft: Math.ceil(phase.seconds - t), fullness, cycle };
}
