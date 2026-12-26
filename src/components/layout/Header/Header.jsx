import { useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Container } from '../../ui/Container/Container';
import { Button } from '../../ui/Button/Button';
import { useActiveSection } from '../../../hooks/useActiveSection';
import { profile } from '../../../data/profile';
import './Header.css';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navHrefs = useMemo(
    () => profile.navLinks.map((link) => link.href),
    []
  );
  const [activeHash, setActiveHash] = useActiveSection(navHrefs, '#hero');

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (event, href) => {
    setActiveHash(href);
    setMenuOpen(false);

    if (href === '#hero') {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = document.getElementById(href.replace(/^#/, ''));
    if (target && typeof target.scrollIntoView === 'function') {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const brandStem = profile.brandName.replace(/\.$/, '');
  const hasTrailingDot = profile.brandName.endsWith('.');

  return (
    <header className="site-header">
      <Container>
        <div className="site-header__bar">
          <a
            href="#hero"
            className="site-header__brand"
            onClick={(event) => handleLinkClick(event, '#hero')}
          >
            <span className="site-header__logo-badge" aria-hidden="true">
              {profile.monogram}
            </span>
            <span>
              {brandStem}
              {hasTrailingDot && <span className="site-header__brand-dot">.</span>}
            </span>
          </a>

          <nav className="site-header__nav" aria-label="Primary navigation">
            {profile.navLinks.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <a
                  key={link.id || link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`site-header__link ${
                    isActive ? 'site-header__link--active' : ''
                  }`.trim()}
                  onClick={(event) => handleLinkClick(event, link.href)}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="site-header__actions">
            <Button
              href="#contact"
              variant="white"
              className="site-header__desktop-cta"
              onClick={(event) => handleLinkClick(event, '#contact')}
            >
              Contact Me
            </Button>

            <button
              type="button"
              className="site-header__toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <X size={20} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className={`site-header__drawer ${
            menuOpen ? 'site-header__drawer--open' : ''
          }`.trim()}
        >
          <ul className="site-header__drawer-list">
            {profile.navLinks.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <li key={link.id || link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={`site-header__drawer-link ${
                      isActive ? 'site-header__drawer-link--active' : ''
                    }`.trim()}
                    onClick={(event) => handleLinkClick(event, link.href)}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <Button
            href="#contact"
            variant="white"
            className="site-header__drawer-cta"
            onClick={(event) => handleLinkClick(event, '#contact')}
          >
            Contact Me
          </Button>
        </nav>
      </Container>
    </header>
  );
}
