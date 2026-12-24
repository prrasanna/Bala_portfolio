import { useRef, useState } from 'react';
import { ArrowUp, Send } from 'lucide-react';
import { Container } from '../../ui/Container/Container';
import { Button } from '../../ui/Button/Button';
import { SocialLinks } from '../../ui/SocialLinks/SocialLinks';
import { useSectionReveal } from '../../../hooks/useSectionReveal';
import { profile } from '../../../data/profile';
import './Footer.css';

export function Footer() {
  const footerRef = useRef(null);
  const [quickEmail, setQuickEmail] = useState('');

  useSectionReveal(footerRef, { y: 16, stagger: 0.06, start: 'top 92%' });

  const handleQuickJump = (event) => {
    event.preventDefault();
    const contactInput = document.getElementById('contact-email');
    if (contactInput && quickEmail.trim()) {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      if (nativeSetter) {
        nativeSetter.call(contactInput, quickEmail.trim());
        contactInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      setQuickEmail('');
    }
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => contactInput?.focus(), 350);
    }
  };

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="site-footer__main">
        <Container>
          <div className="site-footer__top" data-reveal>
            <h2 className="site-footer__headline">
              Let&apos;s <span className="accent-italic">Connect</span> there
            </h2>
            <Button href="#contact">Start a Conversation</Button>
          </div>

          <div className="site-footer__grid">
            <div data-reveal>
              <a href="#hero" className="site-footer__brand">
                <span className="site-footer__logo-badge" aria-hidden="true">
                  BP
                </span>
                <span>
                  Bala<span style={{ color: 'var(--color-amber-500)' }}>.</span>
                </span>
              </a>
              <p className="site-footer__bio">
                Full Stack Web Developer focused on clean frontend systems,
                dependable backend APIs, and accessible product experiences.
              </p>
              <SocialLinks links={profile.socials} />
            </div>

            <div data-reveal>
              <h3 className="site-footer__col-title">Navigation</h3>
              <ul className="site-footer__list">
                {profile.navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="site-footer__link">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#achievements" className="site-footer__link">
                    Achievements
                  </a>
                </li>
                <li>
                  <a href="#certifications" className="site-footer__link">
                    Certifications
                  </a>
                </li>
              </ul>
            </div>

            <div data-reveal>
              <h3 className="site-footer__col-title">Contact</h3>
              <ul className="site-footer__list">
                <li className="site-footer__contact-text">
                  {profile.contact.phone}
                </li>
                <li>
                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="site-footer__link"
                  >
                    {profile.contact.email}
                  </a>
                </li>
                <li className="site-footer__contact-text">
                  {profile.contact.location}
                </li>
                <li>
                  <a
                    href={profile.resumePath}
                    download={profile.resumeFilename}
                    className="site-footer__link"
                  >
                    Download Resume (PDF)
                  </a>
                </li>
              </ul>
            </div>

            <div data-reveal>
              <h3 className="site-footer__col-title">Start a quick message</h3>
              <p className="site-footer__note">
                Enter your email to jump directly to the contact form.
              </p>
              <form
                onSubmit={handleQuickJump}
                className="site-footer__quick-form"
                aria-label="Quick contact email jump"
              >
                <label htmlFor="footer-quick-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-quick-email"
                  type="email"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="Email address"
                  className="site-footer__quick-input"
                  autoComplete="email"
                />
                <button
                  type="submit"
                  className="site-footer__quick-btn"
                  aria-label="Jump to contact form"
                >
                  <Send size={16} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </Container>
      </div>

      <div className="site-footer__bottom">
        <Container>
          <div className="site-footer__bottom-inner">
            <p>
              Copyright &copy; {new Date().getFullYear()}{' '}
              <span className="site-footer__bottom-accent">
                {profile.fullName}
              </span>
              . All Rights Reserved.
            </p>
            <div className="site-footer__bottom-links">
              <a href="#hero" className="site-footer__top-link">
                <ArrowUp size={14} aria-hidden="true" />
                <span>Back to Top</span>
              </a>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}
