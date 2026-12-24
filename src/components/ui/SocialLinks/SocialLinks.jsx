import { Github, Linkedin, Mail, Twitter } from 'lucide-react';
import { isExternalHttpUrl, sanitizeUrl } from '../../../utils/url';
import './SocialLinks.css';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  mail: Mail,
};

export function SocialLinks({ links = [], className = '' }) {
  const safeLinks = links
    .map((link) => ({
      ...link,
      safeHref: sanitizeUrl(link.href, { allowMailto: true }),
    }))
    .filter((link) => Boolean(link.safeHref));

  if (!safeLinks.length) return null;

  return (
    <ul className={`social-links ${className}`.trim()}>
      {safeLinks.map((link, index) => {
        const Icon = ICON_MAP[link.icon] || Mail;
        const isExternal = isExternalHttpUrl(link.safeHref);
        return (
          <li key={link.id || `${link.name}-${index}`}>
            <a
              href={link.safeHref}
              aria-label={link.name}
              className="social-links__item"
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
            >
              <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
