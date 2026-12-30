export const PAGE_LIMIT = 5;

export const getLinkStatus = (item) => {
  if (item.expiresAt && new Date(item.expiresAt) <= new Date()) {
    return {
      label: 'Expired',
      dotClass: 'bg-amber-600',
      badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
      isExpired: true,
    };
  }
  if (item.isActive === false) {
    return {
      label: 'Paused',
      dotClass: 'bg-[#8C8C85]',
      badgeClass: 'border-[#E5E5E0] bg-[#F4F4F2] text-[#3F3F3B]',
      isExpired: false,
    };
  }
  return {
    label: 'Active',
    dotClass: 'bg-emerald-600',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    isExpired: false,
  };
};

export const formatDate = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};
