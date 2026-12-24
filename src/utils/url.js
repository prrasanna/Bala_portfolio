/**
 * Validates that a URL uses an allowed, safe scheme.
 * Rejects javascript:, data:, vbscript:, file:, protocol-relative //, and malformed strings.
 *
 * @param {unknown} rawUrl
 * @param {{ allowMailto?: boolean, allowRelative?: boolean }} [options]
 * @returns {boolean}
 */
export function isSafeUrl(rawUrl, options = {}) {
  const { allowMailto = false, allowRelative = false } = options;
  if (typeof rawUrl !== 'string') return false;

  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  // Reject control characters and whitespace tricks inside URLs
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;

  // Disallow protocol-relative URLs (e.g., //evil.com)
  if (trimmed.startsWith('//')) return false;

  // Relative path / hash anchor handling
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return allowRelative;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();

    if (protocol === 'https:' || protocol === 'http:') {
      return Boolean(parsed.hostname);
    }

    if (allowMailto && protocol === 'mailto:') {
      return Boolean(parsed.pathname && parsed.pathname.includes('@'));
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Returns the trimmed URL if safe, otherwise an empty string.
 *
 * @param {unknown} rawUrl
 * @param {{ allowMailto?: boolean, allowRelative?: boolean }} [options]
 * @returns {string}
 */
export function sanitizeUrl(rawUrl, options = {}) {
  if (!isSafeUrl(rawUrl, options)) return '';
  return rawUrl.trim();
}

/**
 * Determines whether a validated safe URL points to an external HTTP(S) origin.
 *
 * @param {string} url
 * @returns {boolean}
 */
export function isExternalHttpUrl(url) {
  return isSafeUrl(url) && /^https?:\/\//i.test(url.trim());
}
