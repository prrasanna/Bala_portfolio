import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../app/App';

describe('Portfolio App', () => {
  it('renders all required sections in exact order with one h1 and excludes unwanted sections', () => {
    const { container } = render(<App />);

    const sections = Array.from(container.querySelectorAll('main > section'));
    expect(sections.map((el) => el.id)).toEqual([
      'hero',
      'about',
      'skills',
      'experience',
      'projects',
      'achievements',
      'certifications',
      'faq',
      'contact',
    ]);

    expect(container.querySelector('footer')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    const text = container.textContent.toLowerCase();
    expect(text).not.toContain('pricing model');
    expect(text).not.toContain('client testimonials');
    expect(text).not.toContain('news & blogs');
  });

  it('supports accessible FAQ accordion toggle via click and keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    const firstTrigger = screen.getByRole('button', {
      name: /what technologies do you specialize in/i,
    });
    const firstPanelId = firstTrigger.getAttribute('aria-controls');
    const firstPanel = document.getElementById(firstPanelId);

    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(firstPanel).toHaveAttribute('hidden');

    await user.click(firstTrigger);
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(firstPanel).not.toHaveAttribute('hidden');

    firstTrigger.focus();
    await user.keyboard('{Enter}');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(firstPanel).toHaveAttribute('hidden');
  });

  it('validates and submits the contact form with accessible error and status announcements', async () => {
    const user = userEvent.setup();
    render(<App />);

    const contactForm = screen.getByRole('form', { name: /contact form/i });
    const submitButton = within(contactForm).getByRole('button', {
      name: /^submit$/i,
    });
    await user.click(submitButton);

    expect(
      await within(contactForm).findByText(/please enter your name/i)
    ).toBeInTheDocument();
    expect(
      within(contactForm).getByText(/please enter your email address/i)
    ).toBeInTheDocument();
    expect(
      within(contactForm).getByText(/please choose a subject or project type/i)
    ).toBeInTheDocument();
    expect(
      within(contactForm).getByText(/please enter your message/i)
    ).toBeInTheDocument();

    await user.type(within(contactForm).getByLabelText(/your name/i), 'Priya Nair');
    await user.type(
      within(contactForm).getByLabelText(/^email/i),
      'priya@example.com'
    );
    await user.selectOptions(
      within(contactForm).getByLabelText(/subject or project type/i),
      'Full-Time Role'
    );
    await user.type(
      within(contactForm).getByLabelText(/your message/i),
      'We would love to discuss a Full Stack Web Developer opportunity with you.'
    );

    await user.click(submitButton);

    expect(
      await within(contactForm).findByText(/message validated successfully/i)
    ).toBeInTheDocument();
  });

  it('provides a valid same-origin resume download link and safe external social links', () => {
    render(<App />);

    const cvLink = screen.getByRole('link', { name: /download cv/i });
    expect(cvLink).toHaveAttribute('href', '/Bala-Prasanna-Mohan-Resume.pdf');
    expect(cvLink).toHaveAttribute('download', 'Bala-Prasanna-Mohan-Resume.pdf');

    const footer = screen.getByRole('contentinfo');
    const githubLink = within(footer).getByRole('link', { name: /github/i });
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('toggles mobile navigation drawer and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole('button', { name: /open navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders cleanly under prefers-reduced-motion and cleans up ScrollTriggers on unmount', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes('prefers-reduced-motion: reduce'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const { unmount } = render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /bala prasanna/i })
    ).toBeVisible();

    unmount();
    expect(ScrollTrigger.getAll()).toHaveLength(0);

    window.matchMedia = originalMatchMedia;
  });
});
