import axiosInstance from "../utils/axiosInstance";

export const createShortUrl = async (url, slug, expiresAt = '') => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  const payload = { url };
  if (slug?.trim()) {
    payload.slug = slug.trim();
  }
  if (expiresAt) {
    payload.expiresAt = new Date(expiresAt).toISOString();
  }

  const { data } = await axiosInstance.post('/api/create', payload);
  return data.url;
};

export const updateShortUrl = async (id, updates) => {
  const { data } = await axiosInstance.patch(`/api/urls/${id}`, updates);
  return data;
};

export const toggleShortUrlStatus = async (id, isActive) => {
  return updateShortUrl(id, { isActive });
};

export const deleteShortUrl = async (id) => {
  const { data } = await axiosInstance.delete(`/api/urls/${id}`);
  return data;
};
