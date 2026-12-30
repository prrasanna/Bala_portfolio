import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { skills as defaultSkills } from '../../data/skills';
import './Skills.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function clampLevel(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(1, Math.max(0, numeric));
}

export function Skills({ items = defaultSkills }) {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 18, stagger: 0.06 });

  useGSAP(
    () => {
      const container = sectionRef.current;
      if (!container) return undefined;

      const bars = container.querySelectorAll('[data-skill-bar]');
      if (!bars.length) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        bars.forEach((bar) => {
          const level = clampLevel(bar.getAttribute('data-level'));
          gsap.set(bar, { scaleX: level });
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(bars, {
          scaleX: 0,
          duration: 0.75,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: container,
            start: 'top 92%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [items.length] }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section-band section-band--white"
      aria-labelledby="skills-heading"
    >
      <Container>
        <SectionHeading
          headingId="skills-heading"
          eyebrow="My Favorite Tools"
          align="center"
          title={
            <>
              <span className="accent-italic skills__accent-display">
                Exploring the Stack
              </span>
              <br />
              Behind My Builds
            </>
          }
        />

        {items.length > 0 ? (
          <ul className="skills__grid">
            {items.map((skill) => {
              const level = clampLevel(skill.level);
              return (
                <li key={skill.id} className="skills__item" data-reveal>
                  <div
                    className="skills__capsule"
                    style={{ '--skill-accent': skill.accent }}
                  >
                    <span className="skills__icon-ring" aria-hidden="true">
                      {skill.shortCode}
                    </span>
                    <span className="skills__metric">{skill.label}</span>
                    <span className="skills__bar-track" aria-hidden="true">
                      <span
                        className="skills__bar-fill"
                        data-skill-bar
                        data-level={level}
                        style={{ transform: `scaleX(${level})` }}
                      />
                    </span>
                  </div>
                  <span className="skills__name">{skill.name}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="body-copy text-center" style={{ marginTop: 'var(--space-6)' }}>
            Skills information will be added soon.
          </p>
        )}
      </Container>
    </section>
  );
}
