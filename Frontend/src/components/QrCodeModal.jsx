import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, X } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility.js';
import Button from './ui/Button.jsx';

const QrCodeModal = ({ url, filename = 'short-url-qr.png', onClose }) => {
  const canvasWrapRef = useRef(null);
  const [exportError, setExportError] = useState('');
  const dialogRef = useModalAccessibility({ onClose });

  const handleDownload = () => {
    setExportError('');
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (!canvas) {
      setExportError('QR preview could not be exported. Close and try again.');
      return;
    }
    try {
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = filename;
      link.click();
    } catch {
      setExportError('QR preview could not be exported. Close and try again.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      aria-describedby="qr-modal-url"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94dvh] w-full max-w-[456px] overflow-y-auto rounded-[20px] border border-line bg-white p-5 shadow-dialog focus:outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="qr-modal-title"
              className="font-display text-[22px] font-bold leading-tight tracking-[-0.03em] text-ink"
            >
              QR code
            </h2>
            <p
              id="qr-modal-url"
              className="mt-1 break-all font-mono text-[13px] text-ink-muted"
              title={url}
            >
              {url}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex justify-center rounded-[16px] border border-line bg-canvas p-5 sm:p-6">
          <div
            ref={canvasWrapRef}
            className="inline-flex max-w-full rounded-[12px] bg-white p-2 shadow-sm [&_canvas]:!h-[222px] [&_canvas]:!w-[222px] sm:[&_canvas]:!h-[256px] sm:[&_canvas]:!w-[256px]"
          >
            <QRCodeCanvas value={url} size={1024} marginSize={4} level="M" />
          </div>
        </div>

        {exportError && (
          <p
            role="alert"
            className="mt-4 rounded-[10px] bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger"
          >
            {exportError}
          </p>
        )}

        <div className="mt-6 flex items-center gap-3">
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            className="flex-1"
          >
            Close
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleDownload}
            className="flex-[1.3]"
          >
            <Download className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            Download PNG
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;
