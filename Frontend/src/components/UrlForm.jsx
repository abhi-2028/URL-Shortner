import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { ArrowRight, Link2, Loader2 } from 'lucide-react';
import { createShortUrl } from '../api/shortUrl.api.js';
import { getCurrentUser } from '../api/user.api.js';
import ShortUrlResult from './ShortUrlResult.jsx';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

const getMinDateTimeLocal = () => {
  const now = new Date(Date.now() + 60 * 1000);
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
};

const UrlForm = ({ variant = 'default', onCreated, onUrlChange, suppressResult = false, onClose }) => {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const isHero = variant === 'hero';
  const isPanel = variant === 'panel';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a URL.');
      return;
    }

    if (isAuthenticated && expiresAt && new Date(expiresAt) <= new Date()) {
      setError('Expiration date must be in the future.');
      return;
    }

    setIsLoading(true);
    try {
      if (isAuthenticated) {
        const session = await getCurrentUser();
        if (!session?.user) {
          setError('Your session has expired. Sign in again before creating this link.');
          setIsLoading(false);
          return;
        }
      }
      const generated = await createShortUrl(
        url.trim(),
        isAuthenticated ? customSlug : '',
        isAuthenticated ? expiresAt : '',
      );
      setShortUrl(generated);
      onCreated?.({ shortUrl: generated, destination: url.trim() });
      setUrl('');
      setCustomSlug('');
      setExpiresAt('');
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      if (isPanel) onClose?.();
    } catch (err) {
      setError(err.message || 'Could not create short URL.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="url-input"
            className={
              isHero
                ? 'sr-only'
                : 'mb-1.5 block text-[13px] font-medium text-[#3F3F3B]'
            }
          >
            Destination URL
          </label>
          <div className={isHero ? 'flex flex-col gap-2.5 sm:flex-row sm:items-center' : 'space-y-3.5'}>
            <div className="relative min-w-0 flex-1">
              <Link2
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8C85]"
                aria-hidden="true"
              />
              <Input
                id="url-input"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  onUrlChange?.(e.target.value);
                }}
                placeholder="Paste a long URL"
                className={`pl-10 ${isHero ? 'h-[56px] text-[16px]' : 'h-[52px]'}`}
              />
            </div>

            {isHero && (
              <Button
                type="submit"
                size="lg"
                disabled={isLoading}
                className="h-12 w-full px-6 text-[14px] sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Shortening...
                  </>
                ) : (
                  <>
                    Shorten URL
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {isAuthenticated && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-slug"
                className="mb-1.5 block text-[12.5px] font-medium text-[#3F3F3B]"
              >
                Custom slug <span className="font-normal text-[#8C8C85]">(optional)</span>
              </label>
              <Input
                id="custom-slug"
                type="text"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                placeholder="my-custom-link"
                className="font-mono text-[13px]"
              />
            </div>

            <div>
              <label
                htmlFor="expires-at"
                className="mb-1.5 block text-[12.5px] font-medium text-[#3F3F3B]"
              >
                Expires at <span className="font-normal text-[#8C8C85]">(optional)</span>
              </label>
              <Input
                id="expires-at"
                type="datetime-local"
                value={expiresAt}
                min={getMinDateTimeLocal()}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="text-[13px]"
              />
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        {(!isHero && !isPanel) && (
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Shortening...
              </>
            ) : (
              'Shorten URL'
            )}
          </Button>
        )}

        {isPanel && (
          <div className="fixed bottom-0 left-0 right-0 flex gap-3 border-t border-line bg-white px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:absolute sm:bottom-0 sm:left-auto sm:right-0 sm:w-[564px] sm:px-10">
            <Button variant="secondary" size="lg" disabled={isLoading} onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" size="lg" disabled={isLoading} className="flex-[1.4]">
              {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" />Shortening...</> : <>Shorten URL<ArrowRight className="h-4 w-4" /></>}
            </Button>
          </div>
        )}
      </form>
      {!suppressResult && <ShortUrlResult shortUrl={shortUrl} />}
    </div>
  );
};

export default UrlForm;
