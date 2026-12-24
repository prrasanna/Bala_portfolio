import { Github, Linkedin, Mail, Twitter } from 'lucide-react';
import './SocialLinks.css';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  mail: Mail,
};

export function SocialLinks({ links, className = '' }) {
  return (
    <ul className={`social-links ${className}`.trim()}>
      {links.map((link) => {
        const Icon = ICON_MAP[link.icon] || Mail;
        const isExternal = link.href.startsWith('http');
        return (
          <li key={link.name}>
            <a
              href={link.href}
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
