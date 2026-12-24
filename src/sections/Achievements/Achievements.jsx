import { useRef } from 'react';
import { Award, Gauge, GitBranch } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { Button } from '../../components/ui/Button/Button';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { achievements as defaultAchievements } from '../../data/achievements';
import './Achievements.css';

const ICON_MAP = {
  award: Award,
  gauge: Gauge,
  git: GitBranch,
};

export function Achievements({ items = defaultAchievements }) {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 20, stagger: 0.08 });

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="section-band section-band--forest"
      aria-labelledby="achievements-heading"
    >
      <Container>
        <SectionHeading
          headingId="achievements-heading"
          eyebrow="Highlights"
          theme="dark"
          title={
            <>
              Key <span className="accent-italic">Achievements</span>
            </>
          }
          action={
            <Button href="#contact" variant="split-dark">
              Get In Touch
            </Button>
          }
        />

        {items.length > 0 ? (
          <ul className="achievements__grid">
            {items.map((item) => {
              const Icon = ICON_MAP[item.icon] || Award;
              return (
                <li key={item.id} className="achievement-card" data-reveal>
                  <span className="achievement-card__icon" aria-hidden="true">
                    <Icon size={24} strokeWidth={2.2} />
                  </span>
                  <span className="achievement-card__meta">{item.meta}</span>
                  <h3 className="achievement-card__title">{item.title}</h3>
                  <p className="achievement-card__desc">{item.description}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p
            className="body-copy body-copy--light"
            style={{ marginTop: 'var(--space-6)' }}
          >
            Achievements will be added soon.
          </p>
        )}
      </Container>
    </section>
  );
}
