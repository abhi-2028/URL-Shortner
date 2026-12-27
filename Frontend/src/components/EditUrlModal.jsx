import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const toDateTimeLocal = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const getMinDateTimeLocal = () => {
  const now = new Date(Date.now() + 60 * 1000);
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
};

const EditUrlModal = ({ item, isSaving, errorMessage, onSave, onClose }) => {
  const [destinationUrl, setDestinationUrl] = useState(item.full || '');
  const [slug, setSlug] = useState(item.short || '');
  const [expiresAt, setExpiresAt] = useState(toDateTimeLocal(item.expiresAt));
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setValidationError('');

    let formattedUrl = destinationUrl.trim();
    if (!formattedUrl) {
      setValidationError('Destination URL is required.');
      return;
    }
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }

    const trimmedSlug = slug.trim();
    if (!trimmedSlug) {
      setValidationError('Short slug cannot be empty.');
      return;
    }

    if (expiresAt && new Date(expiresAt) <= new Date()) {
      setValidationError('Expiration date must be in the future.');
      return;
    }

    onSave({
      id: item.id,
      updates: {
        url: formattedUrl,
        slug: trimmedSlug,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      },
    });
  };

  const displayedError = validationError || errorMessage;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit short URL"
      onClick={() => !isSaving && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-[1px] sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Edit short link</h3>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="edit-url-input" className="mb-1 block text-xs font-medium text-slate-700">
              Destination URL
            </label>
            <input
              id="edit-url-input"
              type="text"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label htmlFor="edit-slug-input" className="mb-1 block text-xs font-medium text-slate-700">
              Short slug
            </label>
            <input
              id="edit-slug-input"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label htmlFor="edit-expires-input" className="text-xs font-medium text-slate-700">
                Expires at <span className="font-normal text-slate-400">(optional)</span>
              </label>
              {expiresAt && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setExpiresAt('')}
                  className="cursor-pointer text-xs font-medium text-indigo-600 hover:underline"
                >
                  Clear expiry
                </button>
              )}
            </div>
            <input
              id="edit-expires-input"
              type="datetime-local"
              value={expiresAt}
              min={getMinDateTimeLocal()}
              onChange={(e) => setExpiresAt(e.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-50"
            />
          </div>

          {displayedError && (
            <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
              {displayedError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="min-h-10 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 sm:min-h-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-10 cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
            >
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUrlModal;
