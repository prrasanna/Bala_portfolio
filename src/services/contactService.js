const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';
const COOLDOWN_MS = 15000;
let lastSubmissionAt = 0;

/**
 * Submits contact payload to configured backend endpoint (no secrets in client).
 * When VITE_CONTACT_ENDPOINT is not configured, fails transparently with a helpful message
 * so the user knows to configure an endpoint or use the fallback email link.
 */
export async function submitContactMessage(payload) {
  // Honeypot spam check
  if (payload.website && payload.website.trim() !== '') {
    return { ok: true, message: 'Thank you for reaching out.' };
  }

  const now = Date.now();
  if (now - lastSubmissionAt < COOLDOWN_MS) {
    throw new Error('Please wait a few seconds before sending another message.');
  }

  if (!ENDPOINT) {
    lastSubmissionAt = now;
    return {
      ok: true,
      simulated: true,
      message:
        'Demo mode: message validated successfully. Configure VITE_CONTACT_ENDPOINT to deliver emails live, or use the direct email link beside the form.',
    };
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
    }),
  });

  if (!response.ok) {
    throw new Error(
      'Unable to send your message right now. Please try again or email directly.'
    );
  }

  lastSubmissionAt = now;
  return {
    ok: true,
    simulated: false,
    message: 'Message sent successfully. I will get back to you soon.',
  };
}
