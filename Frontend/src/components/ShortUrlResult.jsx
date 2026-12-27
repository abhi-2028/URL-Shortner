import { useState } from 'react';
import QrCodeButton from './QrCodeButton.jsx';

const ShortUrlResult = ({ shortUrl }) => {
  const [copied, setCopied] = useState(false);

  if (!shortUrl) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-5 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <a
        href={shortUrl}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 flex-1 truncate text-sm font-medium text-indigo-600 hover:underline"
      >
        {shortUrl}
      </a>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <QrCodeButton url={shortUrl} />
      </div>
    </div>
  );
};

export default ShortUrlResult;
