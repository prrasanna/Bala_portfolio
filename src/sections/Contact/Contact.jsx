import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '../../components/ui/Container/Container';
import { Button } from '../../components/ui/Button/Button';
import { useSectionReveal } from '../../hooks/useSectionReveal';
import { useContactSubmission } from '../../hooks/useContactSubmission';
import { profile } from '../../data/profile';
import './Contact.css';

export function Contact() {
  const sectionRef = useRef(null);
  useSectionReveal(sectionRef, { y: 18, stagger: 0.07 });

  const { status, feedback, isSubmitting, submit } = useContactSubmission();

  const {
    register,
    handleSubmit,
    reset,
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

  const onSubmit = async (values) => {
    const succeeded = await submit(values);
    if (succeeded) {
      reset();
    }
  };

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
              <li className="contact__detail-row">
                <span className="contact__icon-badge" aria-hidden="true">
                  <Globe size={18} strokeWidth={2.2} />
                </span>
                <a
                  href={profile.contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact__detail-link"
                >
                  {profile.contact.website.replace(/^https?:\/\//, '')}
                </a>
              </li>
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
                  placeholder="Ex. Arjun Kumar"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className={`contact__input ${
                    errors.name ? 'contact__input--invalid' : ''
                  }`.trim()}
                  required
                  {...register('name', {
                    required: 'Please enter your name.',
                    minLength: {
                      value: 2,
                      message: 'Name must be at least 2 characters.',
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
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  className={`contact__input ${
                    errors.email ? 'contact__input--invalid' : ''
                  }`.trim()}
                  required
                  {...register('email', {
                    required: 'Please enter your email address.',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Please enter a valid email address.',
                    },
                  })}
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
                  minLength: {
                    value: 15,
                    message: 'Message must be at least 15 characters.',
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
