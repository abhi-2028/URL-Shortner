import { Trash2 } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility.js';
import Button from './ui/Button.jsx';

const DeleteUrlModal = ({ item, isDeleting, errorMessage, onConfirm, onClose }) => {
  const dialogRef = useModalAccessibility({ onClose, canClose: !isDeleting });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm delete short URL"
      aria-describedby="delete-modal-desc"
      onClick={() => !isDeleting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/45 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-[2px] sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-[12px] border border-[#E5E5E0] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(13,13,13,0.3)] focus:outline-none sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-red-200 bg-red-50 text-[#B91C1C]">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
              Delete short URL?
            </h3>
            <p
              id="delete-modal-desc"
              className="mt-1 break-words text-[13px] leading-relaxed text-[#6B6B65]"
            >
              This permanently deletes{' '}
              <span className="font-mono text-[12px] font-medium text-[#0D0D0D]">
                /{item.short}
              </span>{' '}
              and stops all redirects.
            </p>
          </div>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-3.5 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#B91C1C]"
          >
            {errorMessage}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            variant="secondary"
            size="sm"
            disabled={isDeleting}
            onClick={onClose}
            className="min-h-10 sm:min-h-0"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={isDeleting}
            onClick={onConfirm}
            className="min-h-10 sm:min-h-0"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUrlModal;
