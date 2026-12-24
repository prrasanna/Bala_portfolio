import { useRef } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { Button } from '../../components/ui/Button/Button';
import { Tag } from '../../components/ui/Tag/Tag';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { isExternalHttpUrl, sanitizeUrl } from '../../utils/url';
import { projects as defaultProjects } from '../../data/projects';
import { profile } from '../../data/profile';
import './Projects.css';

export function Projects({ items = defaultProjects }) {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 22, stagger: 0.09 });

  const rawGithubUrl =
    profile.socials.find((social) => social.icon === 'github')?.href || '#contact';
  const githubUrl =
    sanitizeUrl(rawGithubUrl, { allowRelative: true }) || '#contact';
  const githubIsExternal = isExternalHttpUrl(githubUrl);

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
              target={githubIsExternal ? '_blank' : undefined}
              rel={githubIsExternal ? 'noopener noreferrer' : undefined}
            >
              View All Projects
            </Button>
          }
        />

        {items.length > 0 ? (
          <ul className="projects__grid">
            {items.map((project) => {
              const safeRepoUrl = sanitizeUrl(project.repoUrl);
              const safeLiveUrl = sanitizeUrl(project.liveUrl);

              return (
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
                    {Array.isArray(project.tags) && project.tags.length > 0 && (
                      <div className="project-card__tags">
                        {project.tags.map((tag, tagIndex) => (
                          <Tag
                            key={`${project.id}-tag-${tagIndex}`}
                            tone="amber"
                          >
                            {tag}
                          </Tag>
                        ))}
                      </div>
                    )}

                    <div className="project-card__footer">
                      <div className="project-card__text">
                        <h3 className="project-card__title">{project.title}</h3>
                        <p className="project-card__summary">{project.summary}</p>
                      </div>

                      {(safeLiveUrl || safeRepoUrl) && (
                        <div className="project-card__actions">
                          {safeLiveUrl && (
                            <a
                              href={safeLiveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="project-card__live-link"
                              aria-label={`Open live demo for ${project.title}`}
                            >
                              <span>Live</span>
                              <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          )}

                          {safeRepoUrl && (
                            <a
                              href={safeRepoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="project-card__arrow"
                              aria-label={`View ${project.title} on GitHub`}
                            >
                              <ArrowRight
                                size={18}
                                strokeWidth={2.4}
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="body-copy" style={{ marginTop: 'var(--space-6)' }}>
            Projects will be added soon.
          </p>
        )}
      </Container>
    </section>
  );
}
