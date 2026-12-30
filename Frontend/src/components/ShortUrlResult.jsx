import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard.js';
import QrCodeButton from './QrCodeButton.jsx';

const ShortUrlResult = ({ shortUrl }) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  if (!shortUrl) return null;

  const handleCopy = async () => {
    setCopyError('');
    const result = await copyToClipboard(shortUrl);
    if (result.ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError(result.error);
    }
  };

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#99F6E4] bg-[#F0FDFA] p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[#0F766E]"
            aria-hidden="true"
          />
          <a
            href={shortUrl}
            target="_blank"
            rel="noreferrer"
            className="min-w-0 flex-1 truncate font-mono text-[13.5px] font-medium text-[#0F766E] hover:text-[#0D5F59] hover:underline"
          >
            {shortUrl}
          </a>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 ${
              copied
                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                : 'border-[#E5E5E0] bg-white text-[#0D0D0D] hover:bg-[#F4F4F2]'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <a
            href={shortUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Open short URL in new tab"
            className="inline-flex h-8 items-center gap-1 rounded-[7px] border border-[#E5E5E0] bg-white px-2.5 text-xs font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only">Open</span>
          </a>
          <QrCodeButton
            url={shortUrl}
            className="h-8 rounded-[7px] border-[#E5E5E0] bg-white px-2.5 text-xs font-medium text-[#3F3F3B] hover:bg-[#F4F4F2]"
          />
        </div>
      </div>

      {copyError && (
        <p role="alert" className="text-xs text-[#B91C1C]">
          {copyError}
        </p>
      )}
    </div>
  );
};

export default ShortUrlResult;
