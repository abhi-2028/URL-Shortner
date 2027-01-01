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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-[490px] overflow-y-auto rounded-[20px] border border-line bg-white p-6 shadow-dialog focus:outline-none sm:p-7"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-danger-soft text-danger">
            <Trash2 className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[22px] font-bold leading-tight tracking-[-0.03em] text-ink">
              Delete this link?
            </h2>
            <p
              id="delete-modal-desc"
              className="mt-2 break-words text-[14.5px] leading-relaxed text-ink-muted"
            >
              This permanently deletes{' '}
              <span className="font-mono text-[13.5px] font-medium text-ink">
                /{item.short}
              </span>{' '}
              and stops all redirects. This action cannot be undone.
            </p>
          </div>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 rounded-[10px] border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          >
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
          <Button
            variant="secondary"
            size="md"
            disabled={isDeleting}
            onClick={onClose}
            className="w-full sm:w-auto sm:px-5"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="md"
            disabled={isDeleting}
            onClick={onConfirm}
            className="w-full sm:w-auto sm:px-5"
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUrlModal;
