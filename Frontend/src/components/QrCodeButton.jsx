import { Suspense, lazy, useState } from 'react';
import { QrCode } from 'lucide-react';

const QrCodeModal = lazy(() => import('./QrCodeModal.jsx'));

const QrCodeButton = ({
  url,
  filename = 'short-url-qr.png',
  label = 'QR code',
  ariaLabel,
  className = '',
  disabled = false,
  iconOnly = false,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={() => setOpen(true)}
        className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-line bg-white font-display font-bold text-ink transition-colors duration-150 hover:bg-subtle hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
          iconOnly ? 'h-10 w-10' : 'min-h-[44px] px-4 text-[14px]'
        } ${className}`}
      >
        <QrCode className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
        {!iconOnly && <span>{label}</span>}
      </button>

      {open && (
        <Suspense fallback={null}>
          <QrCodeModal url={url} filename={filename} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
};

export default QrCodeButton;
