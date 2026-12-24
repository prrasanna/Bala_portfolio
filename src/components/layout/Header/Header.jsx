import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Container } from '../../ui/Container/Container';
import { Button } from '../../ui/Button/Button';
import { profile } from '../../../data/profile';
import './Header.css';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#hero');

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (href) => {
    setActiveHash(href);
    setMenuOpen(false);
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
            onClick={() => handleLinkClick('#hero')}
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
            {profile.navLinks.map((link) => (
              <a
                key={link.id || link.href}
                href={link.href}
                className={`site-header__link ${
                  activeHash === link.href ? 'site-header__link--active' : ''
                }`.trim()}
                onClick={() => handleLinkClick(link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <Button
              href="#contact"
              variant="white"
              className="site-header__desktop-cta"
              onClick={() => handleLinkClick('#contact')}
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
            {profile.navLinks.map((link) => (
              <li key={link.id || link.href}>
                <a
                  href={link.href}
                  className={`site-header__drawer-link ${
                    activeHash === link.href ? 'site-header__drawer-link--active' : ''
                  }`.trim()}
                  onClick={() => handleLinkClick(link.href)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Button
            href="#contact"
            variant="white"
            className="site-header__drawer-cta"
            onClick={() => handleLinkClick('#contact')}
          >
            Contact Me
          </Button>
        </nav>
      </Container>
    </header>
  );
}
