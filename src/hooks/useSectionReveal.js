import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scoped ScrollTrigger reveal using transform & opacity only.
 * Leaves content fully visible under prefers-reduced-motion.
 */
export function useSectionReveal(containerRef, options = {}) {
  const {
    selector = '[data-reveal]',
    y = 22,
    duration = 0.65,
    stagger = 0.08,
    start = 'top 84%',
  } = options;

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return undefined;

      const targets = container.querySelectorAll(selector);
      if (!targets.length) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(targets, { clearProps: 'transform,opacity,willChange' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(targets, {
          y,
          opacity: 0,
          duration,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,willChange',
          scrollTrigger: {
            trigger: container,
            start,
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );
}
