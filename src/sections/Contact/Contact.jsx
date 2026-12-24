import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { Button } from '../../components/ui/Button/Button';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { useContactSubmission } from '../../hooks/useContactSubmission';
import { CONTACT_LIMITS } from '../../services/contactService';
import { sanitizeUrl } from '../../utils/url';
import { profile } from '../../data/profile';
import './Contact.css';

export function Contact({ prefillEmail = null }) {
  const sectionRef = useRef(null);
  const emailInputRef = useRef(null);
  useSectionReveal(sectionRef, { y: 18, stagger: 0.07 });

  const { status, feedback, isSubmitting, submit } = useContactSubmission();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  useEffect(() => {
    if (!prefillEmail?.email) return;
    setValue('email', prefillEmail.email, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    const timerId = window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 350);
    return () => window.clearTimeout(timerId);
  }, [prefillEmail, setValue]);

  const emailField = register('email', {
    required: 'Please enter your email address.',
    maxLength: {
      value: CONTACT_LIMITS.emailMax,
      message: `Email must be ${CONTACT_LIMITS.emailMax} characters or fewer.`,
    },
    validate: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Please enter a valid email address.';
      }
      return true;
    },
  });

  const onSubmit = async (values) => {
    if (isSubmitting) return;
    const succeeded = await submit(values);
    if (succeeded) {
      reset();
    }
  };

  const safeWebsiteUrl = sanitizeUrl(profile.contact.website);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section-band section-band--white"
      aria-labelledby="contact-heading"
    >
      <Container>
        <div className="contact__grid">
          <div className="contact__info">
            <span className="eyebrow" data-reveal>
              Contact Me
            </span>
            <h2 id="contact-heading" className="heading-section" data-reveal>
              Let&apos;s Talk for{' '}
              <span className="accent-italic">Your Next Project</span>
            </h2>
            <p className="body-copy contact__summary" data-reveal>
              Looking for a Full Stack Web Developer to join your team or build
              a reliable web application? Send a message using the form or reach
              out directly.
            </p>

            <ul className="contact__details" data-reveal>
              <li className="contact__detail-row">
                <span className="contact__icon-badge" aria-hidden="true">
                  <Phone size={18} strokeWidth={2.2} />
                </span>
                <span>{profile.contact.phone}</span>
              </li>
              <li className="contact__detail-row">
                <span className="contact__icon-badge" aria-hidden="true">
                  <Mail size={18} strokeWidth={2.2} />
                </span>
                <a
                  href={`mailto:${profile.contact.email}`}
                  className="contact__detail-link"
                >
                  {profile.contact.email}
                </a>
              </li>
              {safeWebsiteUrl && (
                <li className="contact__detail-row">
                  <span className="contact__icon-badge" aria-hidden="true">
                    <Globe size={18} strokeWidth={2.2} />
                  </span>
                  <a
                    href={safeWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact__detail-link"
                  >
                    {safeWebsiteUrl.replace(/^https?:\/\//, '')}
                  </a>
                </li>
              )}
              <li className="contact__detail-row">
                <span className="contact__icon-badge" aria-hidden="true">
                  <MapPin size={18} strokeWidth={2.2} />
                </span>
                <span>{profile.contact.location}</span>
              </li>
            </ul>
          </div>

          <form
            className="contact__form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-label="Contact form"
            data-reveal
          >
            {/* Honeypot field hidden from assistive tech and users */}
            <div className="contact__honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register('website')}
              />
            </div>

            <div className="contact__row">
              <div className="contact__field">
                <label htmlFor="contact-name" className="contact__label">
                  Your Name<span className="contact__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  maxLength={CONTACT_LIMITS.nameMax}
                  placeholder="Ex. Arjun Kumar"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className={`contact__input ${
                    errors.name ? 'contact__input--invalid' : ''
                  }`.trim()}
                  required
                  {...register('name', {
                    required: 'Please enter your name.',
                    maxLength: {
                      value: CONTACT_LIMITS.nameMax,
                      message: `Name must be ${CONTACT_LIMITS.nameMax} characters or fewer.`,
                    },
                    validate: (value) => {
                      const trimmed = value.trim();
                      if (!trimmed) return 'Please enter your name.';
                      if (trimmed.length < 2) {
                        return 'Name must be at least 2 characters.';
                      }
                      return true;
                    },
                  })}
                />
                {errors.name && (
                  <span
                    id="contact-name-error"
                    className="contact__error"
                    role="alert"
                  >
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div className="contact__field">
                <label htmlFor="contact-email" className="contact__label">
                  Email<span className="contact__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  maxLength={CONTACT_LIMITS.emailMax}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  className={`contact__input ${
                    errors.email ? 'contact__input--invalid' : ''
                  }`.trim()}
                  required
                  {...emailField}
                  ref={(el) => {
                    emailField.ref(el);
                    emailInputRef.current = el;
                  }}
                />
                {errors.email && (
                  <span
                    id="contact-email-error"
                    className="contact__error"
                    role="alert"
                  >
                    {errors.email.message}
                  </span>
                )}
              </div>
            </div>

            <div className="contact__field">
              <label htmlFor="contact-subject" className="contact__label">
                Subject or Project Type
                <span className="contact__required" aria-hidden="true">*</span>
              </label>
              <select
                id="contact-subject"
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? 'contact-subject-error' : undefined
                }
                className={`contact__input ${
                  errors.subject ? 'contact__input--invalid' : ''
                }`.trim()}
                required
                {...register('subject', {
                  required: 'Please choose a subject or project type.',
                  validate: (value) =>
                    value.trim()
                      ? true
                      : 'Please choose a subject or project type.',
                })}
              >
                <option value="">Select an option</option>
                <option value="Full-Time Role">Full-Time Role</option>
                <option value="Freelance Web Application">
                  Freelance Web Application
                </option>
                <option value="Frontend / UI Implementation">
                  Frontend / UI Implementation
                </option>
                <option value="Backend / API Development">
                  Backend / API Development
                </option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
              {errors.subject && (
                <span
                  id="contact-subject-error"
                  className="contact__error"
                  role="alert"
                >
                  {errors.subject.message}
                </span>
              )}
            </div>

            <div className="contact__field">
              <label htmlFor="contact-message" className="contact__label">
                Your Message
                <span className="contact__required" aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                maxLength={CONTACT_LIMITS.messageMax}
                placeholder="Tell me about the role, project scope, or timeline..."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? 'contact-message-error' : undefined
                }
                className={`contact__textarea ${
                  errors.message ? 'contact__textarea--invalid' : ''
                }`.trim()}
                required
                {...register('message', {
                  required: 'Please enter your message.',
                  maxLength: {
                    value: CONTACT_LIMITS.messageMax,
                    message: `Message must be ${CONTACT_LIMITS.messageMax} characters or fewer.`,
                  },
                  validate: (value) => {
                    const trimmed = value.trim();
                    if (!trimmed) return 'Please enter your message.';
                    if (trimmed.length < CONTACT_LIMITS.messageMin) {
                      return `Message must be at least ${CONTACT_LIMITS.messageMin} characters.`;
                    }
                    return true;
                  },
                })}
              />
              {errors.message && (
                <span
                  id="contact-message-error"
                  className="contact__error"
                  role="alert"
                >
                  {errors.message.message}
                </span>
              )}
            </div>

            <div aria-live="polite" aria-atomic="true">
              {feedback && (
                <p
                  className={`contact__status ${
                    status === 'error'
                      ? 'contact__status--error'
                      : 'contact__status--success'
                  }`.trim()}
                >
                  {feedback}
                </p>
              )}
            </div>

            <div className="contact__actions">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Submit'}
              </Button>
              <p className="contact__fallback">
                Prefer direct email?{' '}
                <a href={`mailto:${profile.contact.email}`}>
                  {profile.contact.email}
                </a>
              </p>
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
}
