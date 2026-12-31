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
      aria-label="QR Code Preview"
      aria-describedby="qr-modal-url"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94dvh] w-full max-w-[456px] overflow-y-auto rounded-[20px] border border-line bg-white p-5 text-center shadow-dialog focus:outline-none sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
            QR Code
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] text-[#6B6B65] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          id="qr-modal-url"
          className="mt-1 truncate text-left font-mono text-[11.5px] text-[#6B6B65]"
          title={url}
        >
          {url}
        </p>

        <div
          ref={canvasWrapRef}
          className="mx-auto mt-3 inline-flex max-w-full rounded-[10px] border border-line bg-canvas p-2 [&_canvas]:!h-[222px] [&_canvas]:!w-[222px] sm:mt-4 sm:p-3 sm:[&_canvas]:!h-[256px] sm:[&_canvas]:!w-[256px]"
        >
          <QRCodeCanvas value={url} size={1024} marginSize={4} level="M" />
        </div>

        {exportError && <p role="alert" className="mt-3 text-[13px] text-danger">{exportError}</p>}

        <div className="mt-3 flex items-center justify-center gap-2 sm:mt-5 [@media(max-height:460px)]:!mt-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="min-h-9 flex-1 sm:flex-none sm:px-4"
          >
            Close
          </Button>
          <Button
            size="sm"
            onClick={handleDownload}
            className="min-h-9 flex-1 sm:flex-none sm:px-4"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;
