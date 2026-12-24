import { useRef } from 'react';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { Tag } from '../../components/ui/Tag/Tag';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { sanitizeUrl } from '../../utils/url';
import { certifications as defaultCertifications } from '../../data/certifications';
import './Certifications.css';

export function Certifications({ items = defaultCertifications }) {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 20, stagger: 0.08 });

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="section-band section-band--white"
      aria-labelledby="certifications-heading"
    >
      <Container>
        <SectionHeading
          headingId="certifications-heading"
          eyebrow="Credentials"
          title={
            <>
              Core <span className="accent-italic">Certifications</span>
            </>
          }
        />

        {items.length > 0 ? (
          <ul className="certifications__grid">
            {items.map((cert) => {
              const safeCredentialUrl = sanitizeUrl(cert.credentialUrl);

              return (
                <li key={cert.id} className="cert-card" data-reveal>
                  <div className="cert-card__visual" aria-hidden="true">
                    <span className="cert-card__code">{cert.code}</span>
                    <span className="cert-card__seal">
                      <BadgeCheck size={22} strokeWidth={2.2} />
                    </span>
                  </div>

                  <div className="cert-card__tags">
                    <Tag tone="amber">{cert.issuer}</Tag>
                    <Tag tone="muted">{cert.date}</Tag>
                  </div>

                  <div className="cert-card__body">
                    <h3 className="cert-card__title">{cert.title}</h3>
                    <p className="cert-card__summary">{cert.summary}</p>

                    {safeCredentialUrl && (
                      <a
                        href={safeCredentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-card__link"
                      >
                        <span>Verify Credential</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="body-copy" style={{ marginTop: 'var(--space-6)' }}>
            Certifications will be added soon.
          </p>
        )}
      </Container>
    </section>
  );
}
