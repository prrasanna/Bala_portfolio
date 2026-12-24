import { isSafeUrl } from '../utils/url';

export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  subjectMax: 120,
  messageMin: 15,
  messageMax: 3000,
};

export const REQUEST_TIMEOUT_MS = 10000;
export const COOLDOWN_MS = 15000;

let lastSubmissionAt = 0;

/**
 * Resets the in-memory client submission cooldown (for automated tests only).
 */
export function resetSubmissionCooldown() {
  lastSubmissionAt = 0;
}

function getConfiguredEndpoint() {
  return (import.meta.env.VITE_CONTACT_ENDPOINT || '').trim();
}

function getHttpErrorMessage(status, serverMessage) {
  if (status === 400) {
    return (
      serverMessage ||
      'Your message could not be processed. Please check your entries and try again.'
    );
  }
  if (status === 422) {
    return (
      serverMessage ||
      'Some fields failed validation. Please review the form and try again.'
    );
  }
  if (status === 429) {
    return 'Too many messages sent recently. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'The message service is temporarily unavailable. Please try again later or email directly.';
  }
  return (
    serverMessage ||
    'Unable to send your message right now. Please try again or email directly.'
  );
}

async function extractSafeErrorMessage(response) {
  try {
    const contentType = response.headers?.get?.('content-type') || '';
    if (!contentType.includes('application/json')) return '';
    const body = await response.json();
    const candidate = body?.error || body?.message || '';
    if (typeof candidate !== 'string') return '';
    const trimmed = candidate.trim();
    // Avoid surfacing huge raw stack traces or HTML in UI feedback
    if (!trimmed || trimmed.length > 220) return '';
    return trimmed;
  } catch {
    return '';
  }
}

/**
 * Trims and validates contact payload fields prior to network delivery.
 */
export function normalizeContactPayload(payload = {}) {
  return {
    name: typeof payload.name === 'string' ? payload.name.trim() : '',
    email: typeof payload.email === 'string' ? payload.email.trim() : '',
    subject: typeof payload.subject === 'string' ? payload.subject.trim() : '',
    message: typeof payload.message === 'string' ? payload.message.trim() : '',
    website: typeof payload.website === 'string' ? payload.website.trim() : '',
  };
}

/**
 * Submits a contact payload to the configured backend endpoint (no secrets in client).
 * Never reports fake success when VITE_CONTACT_ENDPOINT is missing or invalid.
 *
 * @param {object} payload
 * @param {{ endpoint?: string, timeoutMs?: number, now?: () => number, fetchImpl?: typeof fetch }} [options]
 */
export async function submitContactMessage(payload, options = {}) {
  const clean = normalizeContactPayload(payload);

  // Honeypot spam check: silently ignore automated bots without hitting the backend
  if (clean.website !== '') {
    return { ok: true, honeypot: true, message: 'Thank you for reaching out.' };
  }

  // Client-side sanity guard before sending network request
  if (clean.name.length < 2 || clean.name.length > CONTACT_LIMITS.nameMax) {
    throw new Error(`Please enter a name between 2 and ${CONTACT_LIMITS.nameMax} characters.`);
  }
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email) ||
    clean.email.length > CONTACT_LIMITS.emailMax
  ) {
    throw new Error('Please enter a valid email address.');
  }
  if (!clean.subject || clean.subject.length > CONTACT_LIMITS.subjectMax) {
    throw new Error('Please choose a subject or project type.');
  }
  if (
    clean.message.length < CONTACT_LIMITS.messageMin ||
    clean.message.length > CONTACT_LIMITS.messageMax
  ) {
    throw new Error(
      `Message must be between ${CONTACT_LIMITS.messageMin} and ${CONTACT_LIMITS.messageMax} characters.`
    );
  }

  const endpoint =
    typeof options.endpoint === 'string'
      ? options.endpoint.trim()
      : getConfiguredEndpoint();

  if (!endpoint || !isSafeUrl(endpoint)) {
    throw new Error(
      'The contact form is not connected to a live mail service yet. Please use the direct email link beside the form.'
    );
  }

  const now = options.now ? options.now() : Date.now();
  if (lastSubmissionAt > 0 && now - lastSubmissionAt < COOLDOWN_MS) {
    throw new Error('Please wait a few seconds before sending another message.');
  }

  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: clean.name,
        email: clean.email,
        subject: clean.subject,
        message: clean.message,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(
        'The request timed out. Please try again or email directly.'
      );
    }
    throw new Error(
      'Network error while sending your message. Please check your connection or email directly.'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const serverMessage = await extractSafeErrorMessage(response);
    throw new Error(getHttpErrorMessage(response.status, serverMessage));
  }

  lastSubmissionAt = now;
  return {
    ok: true,
    honeypot: false,
    message: 'Message sent successfully. I will get back to you soon.',
  };
}
