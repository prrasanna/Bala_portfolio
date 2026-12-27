import { useRef } from 'react';
import { Container } from '../../components/ui/Container/Container';
import { Button } from '../../components/ui/Button/Button';
import { Tag } from '../../components/ui/Tag/Tag';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import portraitIllustration from '../../assets/images/portrait-illustration.svg';
import { profile } from '../../data/profile';
import './About.css';

export function About() {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 20, stagger: 0.08 });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section-band section-band--forest"
      aria-labelledby="about-heading"
    >
      <Container>
        <div className="about__grid">
          <div className="about__visual" data-reveal>
            <div className="about__circle">
              <img
                src={portraitIllustration}
                alt={`Stylized portrait illustration of ${profile.fullName}`}
                className="about__portrait"
                width="420"
                height="460"
                loading="lazy"
              />
            </div>
            <div className="about__tag-cluster" aria-label="Core capabilities">
              {profile.aboutTags.map((tag, index) => (
                <Tag
                  key={tag.id || `${tag.label}-${index}`}
                  tone={tag.tone}
                  className="about__pill"
                >
                  {tag.label}
                </Tag>
              ))}
            </div>
          </div>

          <div className="about__content">
            <span className="eyebrow eyebrow--light" data-reveal>
              About Me
            </span>
            <h2
              id="about-heading"
              className="heading-section heading-section--light about__heading"
              data-reveal
            >
              A Little <span className="about__heading-accent">About Me</span>
            </h2>
            <p className="body-copy body-copy--light about__text" data-reveal>
              {profile.aboutSummary}
            </p>

            <dl className="about__stats" data-reveal>
              {profile.aboutStats.map((stat, index) => (
                <div key={stat.id || `${stat.label}-${index}`}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="about__stat-value">{stat.value}</span>
                    <span className="about__stat-label">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="about__actions" data-reveal>
              <Button
                href={profile.resumePath}
                download={profile.resumeFilename}
                variant="split-dark"
              >
                Download CV
              </Button>
              <span className="about__signature" aria-hidden="true">
                {profile.signature || profile.firstName}
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
