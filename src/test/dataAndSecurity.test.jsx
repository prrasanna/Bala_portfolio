import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { isSafeUrl, sanitizeUrl } from '../utils/url';
import { profile } from '../data/profile';
import { skills } from '../data/skills';
import { education, workExperience } from '../data/experience';
import { projects } from '../data/projects';
import { achievements } from '../data/achievements';
import { certifications } from '../data/certifications';
import { faqs } from '../data/faq';
import { Skills } from '../sections/Skills/Skills';
import { Experience } from '../sections/Experience/Experience';
import { Projects } from '../sections/Projects/Projects';
import { Achievements } from '../sections/Achievements/Achievements';
import { Certifications } from '../sections/Certifications/Certifications';
import { Faq } from '../sections/Faq/Faq';
import { SocialLinks } from '../components/ui/SocialLinks/SocialLinks';

function assertUniqueIds(list, label) {
  const ids = list.map((item) => item.id);
  expect(ids.every(Boolean), `${label} entries must all have an id`).toBe(true);
  expect(new Set(ids).size, `${label} contains duplicate IDs`).toBe(ids.length);
}

describe('URL security helper', () => {
  it('allows safe http, https, optional mailto, and optional relative URLs', () => {
    expect(isSafeUrl('https://github.com/example')).toBe(true);
    expect(isSafeUrl('http://example.com')).toBe(true);
    expect(isSafeUrl('mailto:user@example.com', { allowMailto: true })).toBe(true);
    expect(isSafeUrl('mailto:user@example.com')).toBe(false);
    expect(isSafeUrl('#projects', { allowRelative: true })).toBe(true);
    expect(isSafeUrl('/resume.pdf', { allowRelative: true })).toBe(true);
    expect(isSafeUrl('/resume.pdf')).toBe(false);
  });

  it('rejects javascript:, data:, vbscript:, protocol-relative, and malformed URLs', () => {
    expect(isSafeUrl('javascript:alert(1)', { allowMailto: true, allowRelative: true })).toBe(false);
    expect(isSafeUrl('JAVASCRIPT:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeUrl('//evil.example.com', { allowRelative: true })).toBe(false);
    expect(isSafeUrl('   ')).toBe(false);
    expect(sanitizeUrl('javascript:void(0)')).toBe('');
  });
});

describe('Portfolio data integrity', () => {
  it('has unique non-empty IDs across every data collection', () => {
    assertUniqueIds(profile.aboutStats, 'profile.aboutStats');
    assertUniqueIds(profile.aboutTags, 'profile.aboutTags');
    assertUniqueIds(profile.marqueeItems, 'profile.marqueeItems');
    assertUniqueIds(profile.socials, 'profile.socials');
    assertUniqueIds(profile.navLinks, 'profile.navLinks');
    assertUniqueIds(profile.footerExtraLinks, 'profile.footerExtraLinks');
    assertUniqueIds(skills, 'skills');
    assertUniqueIds(education, 'education');
    assertUniqueIds(workExperience, 'workExperience');
    assertUniqueIds(projects, 'projects');
    assertUniqueIds(achievements, 'achievements');
    assertUniqueIds(certifications, 'certifications');
    assertUniqueIds(faqs, 'faqs');
  });
});

describe('Section resilience with empty, multiple, long, and unsafe data', () => {
  it('renders graceful empty states when data arrays are empty', () => {
    const { container } = render(
      <>
        <Skills items={[]} />
        <Experience educationItems={[]} workItems={[]} />
        <Projects items={[]} />
        <Achievements items={[]} />
        <Certifications items={[]} />
        <Faq items={[]} />
      </>
    );

    expect(container.textContent).toMatch(/skills information will be added soon/i);
    expect(container.textContent).toMatch(/education details will be added soon/i);
    expect(container.textContent).toMatch(/work experience details will be added soon/i);
    expect(container.textContent).toMatch(/projects will be added soon/i);
    expect(container.textContent).toMatch(/achievements will be added soon/i);
    expect(container.textContent).toMatch(/certifications will be added soon/i);
    expect(container.textContent).toMatch(/frequently asked questions will be added soon/i);
  });

  it('supports more than 4 projects, long titles, and filters unsafe project URLs', () => {
    const longTitle =
      'Enterprise Distributed Full Stack Workflow Orchestration and Real-Time Telemetry Monitoring Platform';
    const sampleProjects = Array.from({ length: 6 }, (_, idx) => ({
      id: `proj-${idx + 1}`,
      title: idx === 0 ? longTitle : `Sample Project ${idx + 1}`,
      summary: 'Sample summary for rendering verification.',
      tags: ['React', 'React'],
      image: projects[0].image,
      imageAlt: `Preview ${idx + 1}`,
      repoUrl: idx === 1 ? 'javascript:alert(1)' : `https://github.com/example/repo-${idx + 1}`,
      liveUrl:
        idx === 0
          ? 'https://demo.example.com'
          : idx === 2
            ? 'data:text/html,xss'
            : '',
    }));

    render(<Projects items={sampleProjects} />);

    expect(screen.getByText(longTitle)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
    expect(screen.getByRole('link', { name: /open live demo/i })).toHaveAttribute(
      'href',
      'https://demo.example.com'
    );
    expect(screen.queryAllByRole('link', { name: /open live demo/i })).toHaveLength(1);
    expect(
      screen.queryByRole('link', { name: /sample project 2 on github/i })
    ).not.toBeInTheDocument();
  });

  it('hides missing or unsafe certification verification links and never exposes dev notes', () => {
    render(
      <Certifications
        items={[
          {
            id: 'c-safe',
            code: 'OK',
            title: 'Verified Cert',
            issuer: 'Issuer',
            date: '2026',
            summary: 'Verified summary.',
            credentialUrl: 'https://verify.example.com/123',
          },
          {
            id: 'c-empty',
            code: 'NA',
            title: 'No Link Cert',
            issuer: 'Issuer',
            date: '2026',
            summary: 'No link summary.',
            credentialUrl: '',
          },
          {
            id: 'c-unsafe',
            code: 'XX',
            title: 'Unsafe Link Cert',
            issuer: 'Issuer',
            date: '2026',
            summary: 'Unsafe link summary.',
            credentialUrl: 'javascript:alert(1)',
          },
        ]}
      />
    );

    expect(screen.getAllByRole('link', { name: /verify credential/i })).toHaveLength(1);
    expect(document.body.textContent).not.toMatch(/src\/data\/certifications\.js/i);
  });

  it('filters out unsafe URLs in SocialLinks', () => {
    render(
      <SocialLinks
        links={[
          { id: 's1', name: 'Safe GitHub', href: 'https://github.com/example', icon: 'github' },
          { id: 's2', name: 'Safe Email', href: 'mailto:hello@example.com', icon: 'mail' },
          { id: 's3', name: 'Unsafe JS', href: 'javascript:alert(1)', icon: 'twitter' },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Safe GitHub' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Safe Email' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Unsafe JS' })).not.toBeInTheDocument();
  });
});
