import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, X } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility.js';
import Button from './ui/Button.jsx';

const QrCodeModal = ({ url, filename = 'short-url-qr.png', onClose }) => {
  const canvasWrapRef = useRef(null);
  const dialogRef = useModalAccessibility({ onClose });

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
      aria-describedby="qr-modal-url"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/45 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-[2px] sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94dvh] w-full max-w-xs overflow-y-auto rounded-[12px] border border-[#E5E5E0] bg-white p-4 text-center shadow-[0_24px_60px_-20px_rgba(13,13,13,0.3)] focus:outline-none sm:p-6"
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
          className="mx-auto mt-3 inline-flex max-w-full rounded-[10px] border border-[#E5E5E0] bg-[#FAFAFA] p-2 sm:mt-4 sm:p-3 [&_canvas]:!h-32 [&_canvas]:!w-32 sm:[&_canvas]:!h-44 sm:[&_canvas]:!w-44 [@media(max-height:460px)]:!mt-2.5 [@media(max-height:460px)]:[&_canvas]:!h-32 [@media(max-height:460px)]:[&_canvas]:!w-32"
        >
          <QRCodeCanvas value={url} size={176} marginSize={2} level="M" />
        </div>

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
