import { useEffect } from 'react';
import { Trash2 } from 'lucide-react';

const DeleteUrlModal = ({ item, isDeleting, errorMessage, onConfirm, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDeleting, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm delete short URL"
      onClick={() => !isDeleting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-[1px] sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Trash2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900">Delete short URL?</h3>
            <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">
              This permanently deletes{' '}
              <span className="font-medium text-slate-900">/{item.short}</span> and stops all
              redirects.
            </p>
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="min-h-10 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 sm:min-h-0"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="min-h-10 cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUrlModal;
