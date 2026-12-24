import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { Button } from '../../components/ui/Button/Button';
import { Tag } from '../../components/ui/Tag/Tag';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { projects } from '../../data/projects';
import { profile } from '../../data/profile';
import './Projects.css';

export function Projects() {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 22, stagger: 0.09 });

  const githubUrl =
    profile.socials.find((social) => social.icon === 'github')?.href || '#contact';

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-band section-band--gray"
      aria-labelledby="projects-heading"
    >
      <Container>
        <SectionHeading
          headingId="projects-heading"
          eyebrow="My Portfolio"
          title={
            <>
              My Latest <span className="accent-italic">Projects</span>
            </>
          }
          action={
            <Button
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View All Projects
            </Button>
          }
        />

        <ul className="projects__grid">
          {projects.map((project) => (
            <li key={project.id} className="project-card" data-reveal>
              <div className="project-card__media">
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  className="project-card__image"
                  width="800"
                  height="580"
                  loading="lazy"
                />
              </div>

              <div className="project-card__body">
                <div className="project-card__tags">
                  {project.tags.map((tag) => (
                    <Tag key={tag} tone="amber">
                      {tag}
                    </Tag>
                  ))}
                </div>

                <div className="project-card__footer">
                  <div className="project-card__text">
                    <h3 className="project-card__title">{project.title}</h3>
                    <p className="project-card__summary">{project.summary}</p>
                  </div>

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-card__arrow"
                    aria-label={`View ${project.title} on GitHub`}
                  >
                    <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
