/**
 * Registers GSAP plugins exactly once. Every module imports gsap from here so
 * plugins are guaranteed to be available and configured consistently.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ease, duration } from './tokens';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: ease.settle, duration: duration.base });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText };
