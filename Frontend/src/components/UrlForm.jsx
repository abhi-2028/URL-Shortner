import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { createShortUrl } from '../api/shortUrl.api.js';
import ShortUrlResult from './ShortUrlResult.jsx';

const UrlForm = () => {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a URL.');
      return;
    }

    setIsLoading(true);
    try {
      const generated = await createShortUrl(url.trim(), isAuthenticated ? customSlug : '');
      setShortUrl(generated);
      setUrl('');
      setCustomSlug('');
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
    } catch (err) {
      setError(err.message || 'Could not create short URL.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url-input" className="mb-1 block text-sm font-medium text-slate-700">
            Destination URL
          </label>
          <input
            id="url-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        {isAuthenticated && (
          <div>
            <label htmlFor="custom-slug" className="mb-1 block text-sm font-medium text-slate-700">
              Custom slug <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="custom-slug"
              type="text"
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder="my-custom-link"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Shortening...' : 'Shorten URL'}
        </button>
      </form>

      {error && (
        <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <ShortUrlResult shortUrl={shortUrl} />
    </div>
  );
};

export default UrlForm;
