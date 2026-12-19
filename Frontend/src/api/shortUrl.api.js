import axiosInstance from "../utils/axiosInstance";

export const createShortUrl = async (url, slug) => {
  if(!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  const { data } = await axiosInstance.post('/api/create', { url, slug });
  return data.url;
};