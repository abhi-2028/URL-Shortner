import { useEffect, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, X } from 'lucide-react';

const QrCodeModal = ({ url, filename = 'short-url-qr.png', onClose }) => {
  const canvasWrapRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleDownload = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) return;

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QR Code Preview"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-[1px] sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94dvh] w-full max-w-xs overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-center shadow-xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">QR Code</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-0.5 truncate text-left text-xs text-slate-500" title={url}>
          {url}
        </p>

        <div
          ref={canvasWrapRef}
          className="mx-auto mt-3 inline-flex max-w-full rounded-lg border border-slate-200 bg-white p-2 sm:mt-4 sm:p-3 [&_canvas]:!h-32 [&_canvas]:!w-32 sm:[&_canvas]:!h-44 sm:[&_canvas]:!w-44 [@media(max-height:460px)]:!mt-2.5 [@media(max-height:460px)]:[&_canvas]:!h-32 [@media(max-height:460px)]:[&_canvas]:!w-32"
        >
          <QRCodeCanvas value={url} size={176} marginSize={2} level="M" />
        </div>

        <div className="mt-3 flex items-center justify-center gap-2 sm:mt-5 [@media(max-height:460px)]:!mt-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:flex-none sm:px-4"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-700 sm:flex-none sm:px-4"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;
