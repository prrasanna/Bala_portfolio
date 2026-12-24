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
    expect(text).not.toContain('src/data/certifications.js');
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

  it('validates whitespace-only input, enforces maxLength, and never fakes success when endpoint is unset', async () => {
    const user = userEvent.setup();
    render(<App />);

    const contactForm = screen.getByRole('form', { name: /contact form/i });
    const nameInput = within(contactForm).getByLabelText(/your name/i);
    const emailInput = within(contactForm).getByLabelText(/^email/i);
    const subjectInput = within(contactForm).getByLabelText(/subject or project type/i);
    const messageInput = within(contactForm).getByLabelText(/your message/i);
    const submitButton = within(contactForm).getByRole('button', {
      name: /^submit$/i,
    });

    expect(nameInput).toHaveAttribute('maxLength', '100');
    expect(emailInput).toHaveAttribute('maxLength', '254');
    expect(messageInput).toHaveAttribute('maxLength', '3000');

    // Whitespace-only input must fail validation
    await user.type(nameInput, '   ');
    await user.type(emailInput, '   ');
    await user.type(messageInput, '                 ');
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

    await user.clear(nameInput);
    await user.clear(emailInput);
    await user.clear(messageInput);

    await user.type(nameInput, 'Priya Nair');
    await user.type(emailInput, 'priya@example.com');
    await user.selectOptions(subjectInput, 'Full-Time Role');
    await user.type(
      messageInput,
      'We would love to discuss a Full Stack Web Developer opportunity with you.'
    );

    await user.click(submitButton);

    expect(
      await within(contactForm).findByText(/not connected to a live mail service yet/i)
    ).toBeInTheDocument();
  });

  it('passes quick-email from Footer to Contact via React state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const footer = screen.getByRole('contentinfo');
    const quickInput = within(footer).getByPlaceholderText(/email address/i);
    await user.type(quickInput, 'hiring@company.com');
    await user.click(
      within(footer).getByRole('button', { name: /jump to contact form/i })
    );

    const contactForm = screen.getByRole('form', { name: /contact form/i });
    expect(within(contactForm).getByLabelText(/^email/i)).toHaveValue(
      'hiring@company.com'
    );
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
