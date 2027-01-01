export const PAGE_LIMIT = 5;
export const MAX_PAGE = 1000;

export const getLinkStatus = (item) => {
  if (item.expiresAt && new Date(item.expiresAt) <= new Date()) {
    return {
      label: 'Expired',
      dotClass: 'bg-expired',
      badgeClass: 'bg-expired-soft text-expired',
      isExpired: true,
      isPaused: item.isActive === false,
    };
  }
  if (item.isActive === false) {
    return {
      label: 'Paused',
      dotClass: 'bg-[#B78B1E]',
      badgeClass: 'bg-paused-soft text-paused',
      isExpired: false,
      isPaused: true,
    };
  }
  return {
    label: 'Active',
    dotClass: 'bg-success',
    badgeClass: 'bg-success-soft text-success',
    isExpired: false,
    isPaused: false,
  };
};

export const formatDate = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export const splitShortUrl = (shortUrl, fallbackSlug = '') => {
  if (!shortUrl) return { host: '', path: fallbackSlug ? `/${fallbackSlug}` : '' };
  try {
    const parsed = new URL(shortUrl);
    return {
      host: parsed.host,
      path: parsed.pathname || (fallbackSlug ? `/${fallbackSlug}` : ''),
    };
  } catch {
    return { host: '', path: shortUrl };
  }
};

export const getSafeShortHost = (urls = []) => {
  for (const item of urls) {
    if (!item?.shortUrl) continue;
    try {
      const parsed = new URL(item.shortUrl);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.host;
      }
    } catch {
      // Ignore malformed URLs
    }
  }
  return '';
};
