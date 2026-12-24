import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COOLDOWN_MS,
  CONTACT_LIMITS,
  normalizeContactPayload,
  resetSubmissionCooldown,
  submitContactMessage,
} from '../services/contactService';

const VALID_PAYLOAD = {
  name: '  Priya Nair  ',
  email: '  priya@example.com  ',
  subject: '  Full-Time Role  ',
  message: '  We would love to discuss a Full Stack Web Developer opportunity.  ',
  website: '',
};

const ENDPOINT = 'https://example.com/api/contact';

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (key) =>
        key.toLowerCase() === 'content-type' ? 'application/json' : null,
    },
    json: async () => body,
  };
}

describe('contactService', () => {
  beforeEach(() => {
    resetSubmissionCooldown();
    vi.restoreAllMocks();
  });

  it('trims whitespace and sends a POST request on valid submission', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }));

    const result = await submitContactMessage(VALID_PAYLOAD, {
      endpoint: ENDPOINT,
      fetchImpl: fetchMock,
      now: () => 100000,
    });

    expect(result.ok).toBe(true);
    expect(result.honeypot).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      name: 'Priya Nair',
      email: 'priya@example.com',
      subject: 'Full-Time Role',
      message: 'We would love to discuss a Full Stack Web Developer opportunity.',
    });
  });

  it('never fakes success when endpoint is missing or unsafe', async () => {
    const fetchMock = vi.fn();

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: '',
        fetchImpl: fetchMock,
      })
    ).rejects.toThrow(/not connected to a live mail service/i);

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: 'javascript:alert(1)',
        fetchImpl: fetchMock,
      })
    ).rejects.toThrow(/not connected to a live mail service/i);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only, invalid, and oversized payloads before fetch', async () => {
    const fetchMock = vi.fn();

    await expect(
      submitContactMessage(
        {
          name: '   ',
          email: 'priya@example.com',
          subject: 'General Inquiry',
          message: 'Valid message length here.',
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/name/i);

    await expect(
      submitContactMessage(
        {
          name: 'Priya Nair',
          email: 'not-an-email',
          subject: 'General Inquiry',
          message: 'Valid message length here.',
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/valid email/i);

    await expect(
      submitContactMessage(
        {
          name: 'Priya Nair',
          email: 'priya@example.com',
          subject: 'General Inquiry',
          message: '                         ',
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/message must be between/i);

    await expect(
      submitContactMessage(
        {
          name: 'A'.repeat(CONTACT_LIMITS.nameMax + 1),
          email: 'priya@example.com',
          subject: 'General Inquiry',
          message: 'Valid message length here.',
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/name/i);

    await expect(
      submitContactMessage(
        {
          name: 'Priya Nair',
          email: 'a'.repeat(CONTACT_LIMITS.emailMax) + '@x.com',
          subject: 'General Inquiry',
          message: 'Valid message length here.',
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/valid email/i);

    await expect(
      submitContactMessage(
        {
          name: 'Priya Nair',
          email: 'priya@example.com',
          subject: 'General Inquiry',
          message: 'M'.repeat(CONTACT_LIMITS.messageMax + 1),
        },
        { endpoint: ENDPOINT, fetchImpl: fetchMock }
      )
    ).rejects.toThrow(/3000/);

    expect(normalizeContactPayload({ name: '  Hi  ' }).name).toBe('Hi');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('handles HTTP 400, 422, 429, and 500 responses with clear messages', async () => {
    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: vi.fn().mockResolvedValue(jsonResponse(400, { error: 'Invalid subject field.' })),
      })
    ).rejects.toThrow(/invalid subject field/i);

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: vi.fn().mockResolvedValue(jsonResponse(422, {})),
      })
    ).rejects.toThrow(/validation/i);

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: vi.fn().mockResolvedValue(jsonResponse(429, {})),
      })
    ).rejects.toThrow(/too many messages/i);

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: vi.fn().mockResolvedValue(jsonResponse(500, { error: 'Internal trace' })),
      })
    ).rejects.toThrow(/temporarily unavailable/i);
  });

  it('handles network failures and AbortController timeouts', async () => {
    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
      })
    ).rejects.toThrow(/network error/i);

    const slowFetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => {
          const abortErr = new Error('Aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      });

    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        timeoutMs: 20,
        fetchImpl: slowFetch,
      })
    ).rejects.toThrow(/timed out/i);
  });

  it('short-circuits honeypot submissions without calling fetch', async () => {
    const fetchMock = vi.fn();

    const result = await submitContactMessage(
      { ...VALID_PAYLOAD, website: 'https://spam.example' },
      { endpoint: ENDPOINT, fetchImpl: fetchMock }
    );

    expect(result.ok).toBe(true);
    expect(result.honeypot).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('enforces cooldown between successful submissions and allows retry after window', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }));
    let currentTime = 100000;

    await submitContactMessage(VALID_PAYLOAD, {
      endpoint: ENDPOINT,
      fetchImpl: fetchMock,
      now: () => currentTime,
    });

    currentTime += COOLDOWN_MS - 1000;
    await expect(
      submitContactMessage(VALID_PAYLOAD, {
        endpoint: ENDPOINT,
        fetchImpl: fetchMock,
        now: () => currentTime,
      })
    ).rejects.toThrow(/wait a few seconds/i);

    currentTime += 2000;
    const secondResult = await submitContactMessage(VALID_PAYLOAD, {
      endpoint: ENDPOINT,
      fetchImpl: fetchMock,
      now: () => currentTime,
    });
    expect(secondResult.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
