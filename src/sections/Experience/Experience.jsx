import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, GraduationCap } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { education, workExperience } from '../../data/experience';
import './Experience.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Experience() {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 18, stagger: 0.08 });

  useGSAP(
    () => {
      const container = sectionRef.current;
      if (!container) return undefined;

      const rails = container.querySelectorAll('[data-timeline-rail]');
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(rails, { scaleY: 1 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(rails, {
          scaleY: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: container,
            start: 'top 78%',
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
      id="experience"
      ref={sectionRef}
      className="section-band section-band--white"
      aria-labelledby="experience-heading"
    >
      <Container>
        <SectionHeading
          headingId="experience-heading"
          eyebrow="Education & Work"
          align="center"
          title={
            <>
              My <span className="accent-italic">Academic and</span>
              <br />
              <span className="accent-italic">Professional</span> Journey
            </>
          }
        />

        <div className="experience__grid">
          <div className="experience__card" data-reveal>
            <div className="experience__card-header">
              <span className="experience__icon-badge" aria-hidden="true">
                <GraduationCap size={22} strokeWidth={2.2} />
              </span>
              <h3 className="experience__card-title">Education</h3>
            </div>

            <ol className="experience__timeline">
              <span
                className="experience__rail"
                data-timeline-rail
                aria-hidden="true"
              />
              {education.map((item) => (
                <li key={item.id} className="experience__entry">
                  <span className="experience__period">{item.period}</span>
                  <h4 className="experience__role">{item.institution}</h4>
                  <p className="experience__org">{item.subtitle}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="experience__card" data-reveal>
            <div className="experience__card-header">
              <span className="experience__icon-badge" aria-hidden="true">
                <Briefcase size={22} strokeWidth={2.2} />
              </span>
              <h3 className="experience__card-title">Work Experience</h3>
            </div>

            <ol className="experience__timeline">
              <span
                className="experience__rail"
                data-timeline-rail
                aria-hidden="true"
              />
              {workExperience.map((item) => (
                <li key={item.id} className="experience__entry">
                  <span className="experience__period">
                    {item.period} · {item.location}
                  </span>
                  <h4 className="experience__role">{item.role}</h4>
                  <p className="experience__org">{item.company}</p>
                  <ul className="experience__bullets">
                    {item.highlights.map((bullet) => (
                      <li key={bullet} className="experience__bullet">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
