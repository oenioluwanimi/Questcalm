/**
 * The signature mind form, mounted behind the homepage's opening chapters.
 *
 * Narrative progress (0 to 3) is computed by the stage script in
 * MindStage.astro and broadcast as a `qc:mind` event, so the chapter rail and
 * the copy work identically whether or not WebGL is available. Three.js is
 * imported lazily once the page is idle; the build-time SVG mark beneath
 * remains as the fallback.
 */
import { useEffect, useRef } from 'react';
import { supportsWebGL } from '@/lib/three/capabilities';
import { prefersReducedMotion, isSmallViewport } from '@/lib/motion/env';

interface Props {
  /** The stage element, which carries the latest progress in data-progress. */
  stageSelector: string;
}

const whenIdle = () =>
  new Promise<void>((resolve) => {
    const go = () =>
      'requestIdleCallback' in window ? window.requestIdleCallback(() => resolve(), { timeout: 2000 }) : setTimeout(resolve, 600);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  });

/** Where the form sits: beside the copy on wide screens, above it on phones. */
function pose() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (isSmallViewport()) return { x: 0, y: h > 700 ? 1.08 : 0.98, s: 0.46 };
  if (w < 1100) return { x: 0.95, y: 0.05, s: 0.66 };
  return { x: 1.42, y: 0, s: 0.8 };
}

export default function MindScene({ stageSelector }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    const stage = document.querySelector<HTMLElement>(stageSelector);
    if (!container || !stage || !supportsWebGL()) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      await whenIdle();
      const { createMindForm } = await import('@/lib/three/mindForm');
      if (disposed) return;

      const form = createMindForm({
        container,
        still: prefersReducedMotion(),
        interactive: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
        onReady: () => stage.classList.add('is-live'),
      });

      const place = () => {
        const p = pose();
        form.setPose(p.x, p.y, p.s);
      };
      place();
      form.setProgress(Number(stage.dataset.progress ?? 0));

      const onProgress = (e: Event) => form.setProgress((e as CustomEvent<number>).detail);
      window.addEventListener('qc:mind', onProgress);
      window.addEventListener('resize', place);

      cleanup = () => {
        window.removeEventListener('qc:mind', onProgress);
        window.removeEventListener('resize', place);
        form.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [stageSelector]);

  return <div ref={ref} className="mind-scene" aria-hidden="true" />;
}
