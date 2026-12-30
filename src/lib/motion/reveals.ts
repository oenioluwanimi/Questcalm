/**
 * Declarative scroll reveals. Markup opts in with data attributes so sections
 * stay free of animation code:
 *
 *   data-reveal="lines"     Split into lines that rise from a mask.
 *   data-reveal="rise"      Fade + gentle upward drift.
 *   data-reveal="fade"      Opacity only.
 *   data-reveal="clip"      Image/frame wipes open from the bottom.
 *   data-reveal-stagger     Children rise in sequence.
 *   data-delay="0.2"        Optional delay (seconds) for any of the above.
 *   data-parallax="0.15"    Vertical drift relative to scroll (fraction of height).
 *   data-scrub-text         Words brighten progressively as the block scrolls past.
 */
import { gsap, ScrollTrigger, SplitText } from './gsap';
import { ease, duration, stagger } from './tokens';
import { prefersReducedMotion } from './env';

const delayOf = (el: Element) => Number((el as HTMLElement).dataset.delay ?? 0);

const onEnter = (el: Element, start = 'top 86%') => ({
  trigger: el,
  start,
  once: true,
});

function revealLines(el: HTMLElement) {
  const split = SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    // Keep the original text exposed to assistive tech without aria-label on generic elements.
    aria: 'none',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      return gsap.from(self.lines, {
        yPercent: 105,
        rotate: 1.5,
        transformOrigin: '0% 100%',
        duration: duration.slow,
        ease: ease.settle,
        stagger: stagger.base,
        delay: delayOf(el),
        scrollTrigger: el.dataset.revealImmediate !== undefined ? undefined : onEnter(el),
      });
    },
  });
  return split;
}

function revealRise(el: HTMLElement, distance = 36) {
  gsap.fromTo(
    el,
    { autoAlpha: 0, y: distance },
    { autoAlpha: 1, y: 0, duration: duration.slow, delay: delayOf(el), scrollTrigger: onEnter(el) },
  );
}

function revealFade(el: HTMLElement) {
  gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: duration.slow, delay: delayOf(el), scrollTrigger: onEnter(el) });
}

function revealClip(el: HTMLElement) {
  const media = el.querySelector('img, picture, .clip-media');
  const tl = gsap.timeline({ scrollTrigger: onEnter(el, 'top 80%'), delay: delayOf(el) });
  tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' });
  if (media) tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: ease.settle }, 0);
}

function revealStagger(el: HTMLElement) {
  gsap.fromTo(
    el.children,
    { autoAlpha: 0, y: 28 },
    {
      autoAlpha: 1,
      y: 0,
      duration: duration.slow,
      stagger: stagger.base,
      delay: delayOf(el),
      scrollTrigger: onEnter(el),
    },
  );
}

function parallax(el: HTMLElement) {
  const amount = Number(el.dataset.parallax ?? 0.12);
  gsap.fromTo(
    el,
    { yPercent: amount * -50 },
    {
      yPercent: amount * 50,
      ease: ease.drift,
      scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

function scrubText(el: HTMLElement) {
  const split = SplitText.create(el, { type: 'words', wordsClass: 'scrub-word', aria: 'none' });
  gsap.fromTo(
    split.words,
    { opacity: 0.22 },
    {
      opacity: 1,
      ease: ease.drift,
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 },
    },
  );
}

export function initReveals(root: ParentNode = document) {
  // Reduced motion: content is shown as is (see utilities.css), with no entrance tweens.
  if (prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach(revealLines);
  root.querySelectorAll<HTMLElement>('[data-reveal="rise"]').forEach((el) => revealRise(el));
  root.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach(revealFade);
  root.querySelectorAll<HTMLElement>('[data-reveal="clip"]').forEach(revealClip);
  root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach(revealStagger);
  root.querySelectorAll<HTMLElement>('[data-parallax]').forEach(parallax);
  root.querySelectorAll<HTMLElement>('[data-scrub-text]').forEach(scrubText);
  ScrollTrigger.refresh();
}
