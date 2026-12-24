import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { skills } from '../../data/skills';
import './Skills.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Skills() {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 18, stagger: 0.06 });

  useGSAP(
    () => {
      const container = sectionRef.current;
      if (!container) return undefined;

      const bars = container.querySelectorAll('[data-skill-bar]');
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        bars.forEach((bar) => {
          const level = Number(bar.getAttribute('data-level') || 1);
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
    { scope: sectionRef }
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
              <span className="accent-italic">Exploring the Stack</span>
              <br />
              Behind My Builds
            </>
          }
        />

        <ul className="skills__grid">
          {skills.map((skill) => (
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
                    data-level={skill.level}
                    style={{ transform: `scaleX(${skill.level})` }}
                  />
                </span>
              </div>
              <span className="skills__name">{skill.name}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
