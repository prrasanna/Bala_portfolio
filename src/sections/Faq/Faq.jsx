import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Minus, Plus } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { SectionHeading } from '../../components/ui/SectionHeading/SectionHeading';
import { MarqueeRibbon } from '../../components/ui/MarqueeRibbon/MarqueeRibbon';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { faqs as defaultFaqs } from '../../data/faq';
import { profile } from '../../data/profile';
import './Faq.css';

gsap.registerPlugin(useGSAP);

export function Faq({ items = defaultFaqs }) {
  const sectionRef = useRef(null);
  const [openId, setOpenId] = useState(
    () => items[1]?.id || items[0]?.id || null
  );
  const panelRefs = useRef({});

  useSectionReveal(sectionRef, { y: 18, stagger: 0.06 });

  const { contextSafe } = useGSAP({ scope: sectionRef });

  const toggleItem = contextSafe((id) => {
    const nextId = openId === id ? null : id;
    setOpenId(nextId);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (nextId && !prefersReduced) {
      requestAnimationFrame(() => {
        const panel = panelRefs.current[nextId];
        if (panel) {
          gsap.fromTo(
            panel,
            { opacity: 0, y: -6 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
        }
      });
    }
  });

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="faq__inner">
        <Container narrow>
          <SectionHeading
            headingId="faq-heading"
            eyebrow="FAQs"
            theme="dark"
            align="center"
            title={
              <>
                Questions? <span className="accent-italic">Look here.</span>
              </>
            }
          />

          {items.length > 0 ? (
            <div className="faq__list">
              {items.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `${item.id}-trigger`;
                const panelId = `${item.id}-panel`;

                return (
                  <div
                    key={item.id}
                    className={`faq__item ${isOpen ? 'faq__item--open' : ''}`.trim()}
                    data-reveal
                  >
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        className="faq__trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                      >
                        <span>{item.question}</span>
                        <span className="faq__icon" aria-hidden="true">
                          {isOpen ? (
                            <Minus size={20} strokeWidth={2.4} />
                          ) : (
                            <Plus size={20} strokeWidth={2.4} />
                          )}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      ref={(el) => {
                        panelRefs.current[item.id] = el;
                      }}
                      role="region"
                      aria-labelledby={triggerId}
                      hidden={!isOpen}
                      className="faq__panel"
                    >
                      <p>{item.answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p
              className="body-copy body-copy--light text-center"
              style={{ marginTop: 'var(--space-6)' }}
            >
              Frequently asked questions will be added soon.
            </p>
          )}
        </Container>
      </div>

      <MarqueeRibbon items={profile.marqueeItems} />
    </section>
  );
}
