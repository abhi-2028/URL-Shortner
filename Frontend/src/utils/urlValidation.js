export const RESERVED_SLUGS = new Set([
  'auth',
  'dashboard',
  'not-found',
  'api',
  'health',
]);

export const MAX_URL_LENGTH = 2048;
export const SLUG_PATTERN = /^[A-Za-z0-9_-]{2,40}$/;

export function normalizeDestinationUrl(raw) {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { error: 'Please enter a URL.' };
  }

  // Reject explicit non-http(s) schemes (e.g. javascript:, data:, ftp:, mailto:)
  // while still allowing bare host:port such as localhost:3000 or example.com:8080.
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  let candidate = trimmed;
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    const afterScheme = trimmed.slice(schemeMatch[0].length);
    const isHostPort = !afterScheme.startsWith('//') && /^\d+(?:[/?#]|$)/.test(afterScheme);
    if (!isHostPort) {
      if (scheme !== 'http' && scheme !== 'https') {
        return { error: 'Enter an http:// or https:// web address.' };
      }
      if (!afterScheme.startsWith('//')) {
        return { error: 'Enter a valid http:// or https:// web address.' };
      }
    } else {
      candidate = `https://${trimmed}`;
    }
  } else {
    candidate = `https://${trimmed}`;
  }

  if (candidate.length > MAX_URL_LENGTH) {
    return { error: `URL must be ${MAX_URL_LENGTH} characters or fewer.` };
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { error: 'Enter a valid web address.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { error: 'Enter an http:// or https:// web address.' };
  }

  if (parsed.username || parsed.password) {
    return { error: 'URLs cannot contain embedded usernames or passwords.' };
  }

  if (!parsed.hostname) {
    return { error: 'Enter a valid web address.' };
  }

  return { value: candidate };
}

export function validateCustomSlug(raw, { required = false } = {}) {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return required ? { error: 'Please enter a slug.' } : { value: '' };
  }
  if (!SLUG_PATTERN.test(trimmed)) {
    return { error: 'Use 2 to 40 letters, numbers, hyphens or underscores.' };
  }
  if (RESERVED_SLUGS.has(trimmed.toLowerCase())) {
    return { error: `"${trimmed}" is reserved. Choose a different slug.` };
  }
  return { value: trimmed };
}

export function validateExpiryLocal(raw) {
  if (!raw) return { value: '' };
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return { error: 'Enter a valid expiration date and time.' };
  }
  if (parsed.getTime() <= Date.now()) {
    return { error: 'Expiration date must be in the future.' };
  }
  return { value: raw };
}

export function getMinDateTimeLocal() {
  const now = new Date(Date.now() + 60 * 1000);
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function getFriendlyApiError(err, fallback = 'Something went wrong. Please try again.') {
  const status = err?.response?.status ?? err?.status;
  const serverMessage = err?.response?.data?.message || err?.message || '';

  if (err?.code === 'ECONNABORTED' || /timeout/i.test(serverMessage)) {
    return 'Request timed out. The link may already have been created — check your dashboard before retrying.';
  }
  if (status === 429) {
    return serverMessage || 'Too many requests. Wait a moment and try again.';
  }
  if (status === 409) {
    return serverMessage || 'That slug or link conflicts with an existing record. Refresh and try again.';
  }
  if (status === 400) {
    return serverMessage || 'Please check the details you entered and try again.';
  }
  return serverMessage || fallback;
}
