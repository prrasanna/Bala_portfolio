import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { Button } from '../../components/ui/Button/Button';
import { MarqueeRibbon } from '../../components/ui/MarqueeRibbon/MarqueeRibbon';
import { useTypingRole } from '../../hooks/useTypingRole';
import heroPortrait from '../../assets/images/bala-portrait-hero.png';
import { profile } from '../../data/profile';
import './Hero.css';

gsap.registerPlugin(useGSAP);

export function Hero() {
  const heroRef = useRef(null);
  const { text: typedRole, isReduced } = useTypingRole(profile.heroRoles);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-hero-item]', { clearProps: 'transform,opacity,willChange' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-hero-item]', {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,willChange',
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  return (
    <section id="hero" ref={heroRef} className="hero" aria-labelledby="hero-heading">
      <Container>
        <div className="hero__inner">
          <div className="hero__copy">
            <div className="hero__greeting" data-hero-item>
              <span className="hero__corner hero__corner--tl" aria-hidden="true" />
              <span className="hero__corner hero__corner--tr" aria-hidden="true" />
              <span className="hero__corner hero__corner--bl" aria-hidden="true" />
              <span className="hero__corner hero__corner--br" aria-hidden="true" />
              {profile.greeting}
            </div>

            <h1 id="hero-heading" className="heading-display hero__title" data-hero-item>
              I&apos;m{' '}
              <span className="hero__title-name">
                {profile.heroDisplayName.replace(/ (\S+)$/, '\u00A0$1')},
              </span>
              <br />
              <span className="hero__role-line">
                <span className="sr-only">Frontend Developer and Full Stack Developer</span>
                <span className="hero__role-text" aria-hidden="true">
                  {typedRole}
                </span>
                {!isReduced && (
                  <span className="hero__cursor" aria-hidden="true" />
                )}
              </span>
              <br />
              Based in {profile.location}.
            </h1>

            <p className="body-copy hero__summary" data-hero-item>
              {profile.heroSummary}
            </p>

            <div className="hero__actions" data-hero-item>
              <Button href="#projects">View My Portfolio</Button>
              <Button href="#contact" variant="outline">
                Hire Me
              </Button>
            </div>
          </div>

          <div className="hero__visual" data-hero-item>
            <div className="hero__stage">
              <div className="hero__glow" aria-hidden="true" />
              <div className="hero__blob" aria-hidden="true" />
              <div className="hero__portrait-popout">
                <img
                  src={heroPortrait}
                  alt={`Professional portrait of ${profile.fullName}`}
                  className="hero__portrait"
                  width="745"
                  height="920"
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              <a
                href="#contact"
                className="hero__badge-sticker"
              >
                <span className="sr-only">Hire me — jump to contact section</span>
                <svg
                  className="hero__badge-svg"
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  focusable="false"
                  role="presentation"
                >
                  <defs>
                    <path
                      id="hire-circle-path"
                      d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                    />
                  </defs>
                  <text
                    fill="#ffffff"
                    fontSize="9.4"
                    fontWeight="700"
                    letterSpacing="1.6"
                  >
                    <textPath
                      href="#hire-circle-path"
                      textLength="222"
                      lengthAdjust="spacing"
                    >
                      HIRE ME • HIRE ME • HIRE ME •
                    </textPath>
                  </text>
                </svg>
                <span className="hero__badge-center" aria-hidden="true">
                  <ArrowUpRight size={18} strokeWidth={2.5} />
                </span>
              </a>

              <span className="hero__float-pill hero__float-pill--dark">
                {profile.role}
              </span>
              <span className="hero__float-pill hero__float-pill--amber">
                {profile.heroStackPill}
              </span>
            </div>
          </div>
        </div>
      </Container>

      <MarqueeRibbon items={profile.marqueeItems} layered />
    </section>
  );
}
