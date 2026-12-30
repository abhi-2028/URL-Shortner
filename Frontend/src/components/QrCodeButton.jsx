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
        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#E5E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 ${className}`}
      >
        <QrCode className="h-3.5 w-3.5 text-[#0F766E]" />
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
