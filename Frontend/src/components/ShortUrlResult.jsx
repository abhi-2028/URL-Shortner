import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard.js';
import QrCodeButton from './QrCodeButton.jsx';

const ShortUrlResult = ({ shortUrl, onReset, variant = 'panel' }) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const timerRef = useRef(null);

  useEffect(() => () => timerRef.current && clearTimeout(timerRef.current), []);

  if (!shortUrl) return null;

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
    <div className="mt-4 space-y-3" role="status" aria-live="polite">
      <div className={`rounded-[16px] border border-accent-border bg-accent-soft p-4 sm:p-5 ${variant === 'banner' ? '' : 'max-w-[606px]'}`}>
        <div className="flex items-center gap-2 font-display text-[18px] text-success">
          <Check className="h-5 w-5" strokeWidth={2} />
          <span>{variant === 'banner' ? 'Link created' : 'Your link is ready'}</span>
        </div>
        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 block break-all font-mono text-[16px] text-ink underline-offset-4 hover:underline"
        >
          {shortUrl}
        </a>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={handleCopy} className={`col-span-2 inline-flex h-[52px] items-center justify-center gap-2 rounded-[10px] border px-4 text-[15px] font-display sm:col-span-1 ${copied ? 'border-success bg-success text-white' : 'border-accent bg-accent text-white hover:bg-accent-hover'}`}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy link'}
          </button>
          <QrCodeButton url={shortUrl} className="h-[52px] rounded-[10px] text-[15px]" />
          <a href={shortUrl} target="_blank" rel="noreferrer" className="col-span-2 inline-flex h-[52px] items-center justify-center gap-2 rounded-[10px] border border-line bg-white text-[15px] font-display text-ink hover:bg-subtle sm:col-span-1">
            <ExternalLink className="h-4 w-4" /> Open
          </a>
        </div>
      </div>
      {copyError && <p role="alert" className="rounded-[10px] bg-danger-soft px-3 py-2 text-[13px] text-danger">{copyError}</p>}
      {onReset && <button type="button" onClick={onReset} className="text-[14px] font-bold text-accent hover:underline">Shorten another</button>}
    </div>
  );
};

export default ShortUrlResult;
