import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { ArrowRight, Link2, Loader2 } from 'lucide-react';
import { createShortUrl } from '../api/shortUrl.api.js';
import { getCurrentUser } from '../api/user.api.js';
import {
  getFriendlyApiError,
  getMinDateTimeLocal,
  normalizeDestinationUrl,
  validateCustomSlug,
  validateExpiryLocal,
} from '../utils/urlValidation.js';
import ShortUrlResult from './ShortUrlResult.jsx';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

const UrlForm = ({
  variant = 'default',
  onCreated,
  onUrlChange,
  suppressResult = false,
  onClose,
  onSubmittingChange,
  slugPrefix = '',
  idPrefix = '',
  inputRef: externalInputRef,
}) => {
  const [url, setUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const submittingRef = useRef(false);
  const internalInputRef = useRef(null);
  const inputRef = externalInputRef || internalInputRef;

  const { isAuthenticated } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const isHero = variant === 'hero';
  const isPanel = variant === 'panel';
  const isHeroGuest = isHero && !isAuthenticated;
  const isHeroSignedIn = isHero && isAuthenticated;
  const urlId = `${idPrefix}url-input`;
  const slugId = `${idPrefix}custom-slug`;
  const expiryId = `${idPrefix}expires-at`;

  const setSubmitting = (value) => {
    submittingRef.current = value;
    setIsLoading(value);
    onSubmittingChange?.(value);
  };

  const clearStaleResult = () => {
    if (shortUrl) setShortUrl('');
  };

  const handleReset = () => {
    setShortUrl('');
    setError('');
    setUrl('');
    setCustomSlug('');
    setExpiresAt('');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');

    const urlCheck = normalizeDestinationUrl(url);
    if (urlCheck.error) {
      setError(urlCheck.error);
      return;
    }

    let validSlug = '';
    if (isAuthenticated) {
      const slugCheck = validateCustomSlug(customSlug);
      if (slugCheck.error) {
        setError(slugCheck.error);
        return;
      }
      validSlug = slugCheck.value;

      const expiryCheck = validateExpiryLocal(expiresAt);
      if (expiryCheck.error) {
        setError(expiryCheck.error);
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isAuthenticated) {
        let session;
        try {
          session = await getCurrentUser();
        } catch {
          setError('Could not verify your session. Sign in again before creating this link.');
          return;
        }
        if (!session?.user) {
          setError('Your session has expired. Sign in again before creating this link.');
          return;
        }
      }

      const generated = await createShortUrl(
        urlCheck.value,
        isAuthenticated ? validSlug : '',
        isAuthenticated ? expiresAt : '',
      );
      setShortUrl(generated);
      onCreated?.({ shortUrl: generated, destination: urlCheck.value });
      setUrl('');
      setCustomSlug('');
      setExpiresAt('');
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      if (isPanel) onClose?.();
    } catch (err) {
      setError(getFriendlyApiError(err, 'Could not create short URL.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (isHero && shortUrl && !suppressResult) {
    return (
      <ShortUrlResult
        shortUrl={shortUrl}
        onReset={handleReset}
        isGuest={!isAuthenticated}
        showDashboardLink={isAuthenticated}
        autoFocus
      />
    );
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className={isHeroGuest ? 'space-y-3' : 'space-y-5'} noValidate>
        {isHeroGuest ? (
          <div>
            <label htmlFor={urlId} className="sr-only">
              Destination URL
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-[14px] sm:border sm:border-line sm:bg-white sm:p-2 sm:shadow-panel sm:focus-within:border-accent sm:focus-within:ring-2 sm:focus-within:ring-accent/15">
              <div className="relative min-w-0 flex-1">
                <Link2
                  className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-subtle"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id={urlId}
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    clearStaleResult();
                    onUrlChange?.(e.target.value);
                  }}
                  placeholder="Paste a long URL"
                  className="h-[56px] w-full rounded-[10px] border border-line bg-white pl-11 pr-4 text-[16px] text-ink placeholder:text-ink-subtle transition-colors hover:border-line-strong focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:rounded-[8px] sm:border-0 sm:bg-transparent sm:shadow-none sm:focus:ring-0"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={isLoading}
                className="h-[56px] w-full px-6 text-[15px] sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Shortening…
                  </>
                ) : (
                  <>
                    Shorten URL
                    <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <label
                htmlFor={urlId}
                className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
              >
                Destination URL
              </label>
              <div className="relative min-w-0">
                <Link2
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-subtle"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <Input
                  ref={inputRef}
                  id={urlId}
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    clearStaleResult();
                    onUrlChange?.(e.target.value);
                  }}
                  placeholder="https://example.com/your-long-page"
                  className="pl-11"
                />
              </div>
            </div>

            {isAuthenticated && (
              <div className={isPanel ? 'space-y-5' : 'grid grid-cols-1 gap-4 sm:grid-cols-2'}>
                <div>
                  <label
                    htmlFor={slugId}
                    className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
                  >
                    Custom slug <span className="font-normal text-ink-subtle">(optional)</span>
                  </label>
                  <div className="flex h-[52px] items-center overflow-hidden rounded-[10px] border border-line bg-white transition-colors hover:border-line-strong focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                    {slugPrefix ? (
                      <span className="flex h-full shrink-0 items-center border-r border-line bg-subtle px-3 font-mono text-[13px] text-ink-muted">
                        {slugPrefix}/
                      </span>
                    ) : (
                      <span className="flex h-full shrink-0 items-center border-r border-line bg-subtle px-3 font-mono text-[14px] text-ink-muted">
                        /
                      </span>
                    )}
                    <input
                      id={slugId}
                      type="text"
                      value={customSlug}
                      onChange={(e) => {
                        setCustomSlug(e.target.value);
                        clearStaleResult();
                      }}
                      placeholder="launch-notes"
                      className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none"
                    />
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-ink-muted">
                    2–40 letters, numbers, hyphens or underscores.
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor={expiryId}
                      className="block text-[13.5px] font-medium text-ink-secondary"
                    >
                      Expires at <span className="font-normal text-ink-subtle">(optional)</span>
                    </label>
                    {expiresAt && (
                      <button
                        type="button"
                        onClick={() => setExpiresAt('')}
                        className="cursor-pointer text-[12.5px] font-medium text-accent hover:underline"
                      >
                        Clear expiry
                      </button>
                    )}
                  </div>
                  <Input
                    id={expiryId}
                    type="datetime-local"
                    value={expiresAt}
                    min={getMinDateTimeLocal()}
                    onChange={(e) => {
                      setExpiresAt(e.target.value);
                      clearStaleResult();
                    }}
                    className="text-[14px]"
                  />
                  <p className="mt-1.5 text-[12.5px] text-ink-muted">
                    Uses your local time zone.
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-[10px] border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          >
            {error}
          </p>
        )}

        {isHeroSignedIn && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" size="lg" disabled={isLoading} className="w-full sm:w-auto sm:px-6">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Shortening…
                </>
              ) : (
                <>
                  Shorten URL
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </>
              )}
            </Button>
            <Link
              to="/dashboard"
              className="inline-flex min-h-[52px] items-center justify-center rounded-[10px] border border-line bg-white px-5 font-display text-[15px] font-bold text-ink transition-colors hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open dashboard
            </Link>
          </div>
        )}

        {!isHero && !isPanel && (
          <Button type="submit" size="lg" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Shortening…
              </>
            ) : (
              'Shorten URL'
            )}
          </Button>
        )}

        {isPanel && (
          <div className="fixed bottom-0 left-0 right-0 flex gap-3 border-t border-line bg-white px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:absolute sm:bottom-0 sm:left-0 sm:right-0 sm:px-10">
            <Button
              variant="secondary"
              size="lg"
              disabled={isLoading}
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={isLoading} className="flex-[1.4]">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Shortening…
                </>
              ) : (
                <>
                  Shorten URL
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        )}
      </form>

      {!suppressResult && !isHero && shortUrl && (
        <div className="mt-4">
          <ShortUrlResult shortUrl={shortUrl} isGuest={!isAuthenticated} />
        </div>
      )}
    </div>
  );
};

export default UrlForm;
