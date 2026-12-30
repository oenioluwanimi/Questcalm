/**
 * The signature mind sculpture, mounted in the homepage's opening stage.
 *
 * Narrative progress (0 to 3) is computed by the stage script in
 * MindStage.astro and broadcast as a `qc:mind` event. The renderer is
 * imported once the page is idle; the still image beneath stays in place
 * if WebGL is unavailable. The form is placed from the arch's real size, so
 * the composition holds at every viewport.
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
      'requestIdleCallback' in window ? window.requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 400);
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
  });

export default function MindScene({ stageSelector }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    const stage = document.querySelector<HTMLElement>(stageSelector);
    const aperture = stage?.querySelector<HTMLElement>('[data-aperture]');
    if (!container || !stage || !aperture || !supportsWebGL()) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      await whenIdle();
      const { createSculpture } = await import('@/lib/mind/sculpture');
      if (disposed) return;

      const form = createSculpture({
        container,
        still: prefersReducedMotion(),
        interactive: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
        onReady: () => stage.classList.add('is-live'),
      });
      if (!form) return;

      // Centre the form on the arch, with the crown rising past its top edge.
      const place = () => {
        const box = container.getBoundingClientRect();
        const a = aperture.getBoundingClientRect();
        const h = box.height || window.innerHeight;
        const cx = a.left + a.width / 2 - (box.left + box.width / 2);
        const small = isSmallViewport();
        const cy = a.top + a.height * (small ? 0.5 : 0.47) - (box.top + box.height / 2);
        const scale = (Math.min(a.height * (small ? 1.02 : 0.98), a.width * (small ? 1.5 : 1.3)) / h) * 0.6;
        form.setPose(cx / h, -cy / h, scale);
      };
      place();
      form.setProgress(Number(stage.dataset.progress ?? 0));

      const onProgress = (e: Event) => form.setProgress((e as CustomEvent<number>).detail);
      window.addEventListener('qc:mind', onProgress);
      const ro = new ResizeObserver(place);
      ro.observe(aperture);

      cleanup = () => {
        window.removeEventListener('qc:mind', onProgress);
        ro.disconnect();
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
