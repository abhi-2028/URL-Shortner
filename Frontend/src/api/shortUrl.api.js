import axiosInstance from "../utils/axiosInstance";

export const createShortUrl = async (url, slug) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  const payload = slug?.trim() ? { url, slug: slug.trim() } : { url };
  const { data } = await axiosInstance.post('/api/create', payload);
  return data.url;
};

export const updateShortUrl = async (id, updates) => {
  const { data } = await axiosInstance.patch(`/api/urls/${id}`, updates);
  return data;
};

export const deleteShortUrl = async (id) => {
  const { data } = await axiosInstance.delete(`/api/urls/${id}`);
  return data;
};
