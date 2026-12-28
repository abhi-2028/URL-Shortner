import { Suspense, lazy, useState } from 'react';
import { QrCode } from 'lucide-react';

const QrCodeModal = lazy(() => import('./QrCodeModal.jsx'));

const QrCodeButton = ({ url, filename = 'short-url-qr.png', className = '' }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 ${className}`}
      >
        <QrCode className="h-3.5 w-3.5 text-indigo-600" />
        QR Code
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
