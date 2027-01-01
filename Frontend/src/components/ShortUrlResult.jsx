import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard.js';
import QrCodeButton from './QrCodeButton.jsx';

const ShortUrlResult = ({
  shortUrl,
  onReset,
  onDismiss,
  variant = 'panel',
  isGuest = false,
  showDashboardLink = false,
  autoFocus = false,
  heading,
}) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const timerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    setCopied(false);
    setCopyError('');
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [shortUrl]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (autoFocus && shortUrl) {
      containerRef.current?.focus();
    }
  }, [autoFocus, shortUrl]);

  if (!shortUrl) return null;

  const isBanner = variant === 'banner';
  const title = heading || (isBanner ? 'Link created' : 'Your link is ready');

  const handleCopy = async () => {
    setCopyError('');
    const result = await copyToClipboard(shortUrl);
    if (result.ok) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setCopied(true);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError('Clipboard access blocked. Select the link above and copy it manually.');
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={`focus:outline-none ${isBanner ? '' : 'max-w-[606px]'}`}
    >
      <div
        role="status"
        aria-live="polite"
        className={`rounded-[16px] border border-accent-border bg-accent-soft ${
          isBanner ? 'px-4 py-4 sm:px-5' : 'p-5 sm:p-6'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 font-display text-[17px] font-bold text-success">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
              <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span>{title}</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss created link"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-ink-muted transition-colors hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={isBanner ? 'mt-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between' : 'mt-4 space-y-4'}>
          <a
            href={shortUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={shortUrl}
            className="block min-w-0 select-all break-all font-mono text-[16px] leading-snug text-ink underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[17px]"
          >
            {shortUrl}
          </a>

          <div className={`grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center ${isBanner ? 'shrink-0' : ''}`}>
            <button
              type="button"
              onClick={handleCopy}
              className={`col-span-2 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border px-4 font-display text-[14px] font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:col-span-1 sm:px-5 ${
                copied
                  ? 'border-success bg-success text-white'
                  : 'border-accent bg-accent text-white hover:border-accent-hover hover:bg-accent-hover'
              }`}
            >
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              )}
              {copied ? 'Copied!' : 'Copy link'}
            </button>

            <QrCodeButton
              url={shortUrl}
              className="min-h-[46px] px-4 text-[14px]"
            />

            <a
              href={shortUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-4 font-display text-[14px] font-bold text-ink transition-colors duration-150 hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>Open</span>
            </a>
          </div>
        </div>
      </div>

      {copyError && (
        <p
          role="alert"
          className="mt-3 rounded-[10px] bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger"
        >
          {copyError}
        </p>
      )}

      {(isGuest || showDashboardLink || onReset) && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
          {isGuest && (
            <span className="text-ink-muted">Copy this guest link before leaving.</span>
          )}
          {showDashboardLink && (
            <Link
              to="/dashboard"
              className="font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open dashboard
            </Link>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="cursor-pointer font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Shorten another
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ShortUrlResult;
