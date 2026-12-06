/**
 * Hero "living form" island.
 *
 * Mounts the shared Three.js form behind the opening chapters and maps scroll
 * progress through the stage to the narrative dial: the deeper you read, the
 * calmer the form becomes. Three.js is imported lazily so it never blocks the
 * first paint; the CSS orb beneath remains as the fallback.
 */
import { useEffect, useRef } from 'react';
import { supportsWebGL } from '@/lib/three/capabilities';
import { prefersReducedMotion, isSmallViewport, clamp, lerp } from '@/lib/motion/env';
import { ScrollTrigger } from '@/lib/motion/gsap';

interface Props {
  /** Element whose scroll range drives the calm transition. */
  stageSelector: string;
}

/** Resolve once the page has loaded and the main thread is idle. */
const whenIdle = () =>
  new Promise<void>((resolve) => {
    const go = () =>
      'requestIdleCallback' in window ? window.requestIdleCallback(() => resolve(), { timeout: 2500 }) : setTimeout(resolve, 800);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  });

const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function HeroScene({ stageSelector }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    const stage = document.querySelector<HTMLElement>(stageSelector);
    if (!container || !stage || !supportsWebGL()) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      await whenIdle();
      const { createOrganicForm } = await import('@/lib/three/organicForm');
      if (disposed) return;

      const reduce = prefersReducedMotion();
      const form = createOrganicForm({
        container,
        palette: 'journey',
        still: reduce,
        interactive: !isSmallViewport(),
        onReady: () => container.classList.add('is-ready'),
      });

      // Composition: offset to the right on wide screens, centred and higher on phones.
      const basePose = () =>
        isSmallViewport() ? { x: 0.55, y: 1.45, s: 0.85 } : window.innerWidth < 1100 ? { x: 0.8, y: 0.2, s: 0.95 } : { x: 1.25, y: 0.22, s: 1.02 };

      const applyProgress = (p: number) => {
        const base = basePose();
        const toCentre = smoothstep(0.05, 0.42, p);
        form.setCalm(smoothstep(0.12, 0.85, p));
        form.setPose(lerp(base.x, 0, toCentre), lerp(base.y, 0, toCentre), lerp(base.s, base.s * 1.12, toCentre) * (1 - smoothstep(0.85, 1, p) * 0.25));
      };

      applyProgress(0);
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });

      cleanup = () => {
        trigger.kill();
        form.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [stageSelector]);

  return <div ref={ref} className="hero-scene" aria-hidden="true" />;
}
