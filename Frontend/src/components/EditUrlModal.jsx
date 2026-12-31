import { useState } from 'react';
import { X } from 'lucide-react';
import { useModalAccessibility } from '../hooks/useModalAccessibility.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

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
  const dialogRef = useModalAccessibility({ onClose, canClose: !isSaving });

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

    const updates = {};
    if (formattedUrl !== (item.full || '').trim()) updates.url = formattedUrl;
    if (trimmedSlug !== (item.short || '').trim()) updates.slug = trimmedSlug;
    const initialExpiry = toDateTimeLocal(item.expiresAt);
    if (expiresAt !== initialExpiry) {
      updates.expiresAt = expiresAt ? new Date(expiresAt).toISOString() : null;
    }
    if (Object.keys(updates).length === 0) return;
    onSave({ id: item.id, updates });
  };

  const displayedError = validationError || errorMessage;
  const slugChanged = slug.trim() !== (item.short || '').trim();
  const initialUrl = (item.full || '').trim();
  const initialExpiry = toDateTimeLocal(item.expiresAt);
  const unchanged =
    destinationUrl.trim() === initialUrl &&
    slug.trim() === (item.short || '').trim() &&
    expiresAt === initialExpiry;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit short URL"
      aria-describedby="edit-modal-desc"
      onClick={() => !isSaving && onClose()}
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 p-0 backdrop-blur-[1px]"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="h-full max-h-[100dvh] w-full overflow-y-auto border-l border-line bg-white p-5 shadow-dialog focus:outline-none sm:w-[564px] sm:p-10"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-[28px] tracking-[-0.04em] text-ink">
              Edit link
            </h3>
            <p id="edit-modal-desc" className="mt-0.5 text-[12.5px] text-[#6B6B65]">
              Changes take effect immediately on the next redirect.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] text-[#6B6B65] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="edit-url-input"
              className="mb-1.5 block text-[12.5px] font-medium text-[#3F3F3B]"
            >
              Destination URL
            </label>
            <Input
              id="edit-url-input"
              type="text"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              disabled={isSaving}
              maxLength={2048}
            />
          </div>

          <div>
            <label
              htmlFor="edit-slug-input"
              className="mb-1.5 block text-[12.5px] font-medium text-[#3F3F3B]"
            >
              Short slug
            </label>
            <Input
              id="edit-slug-input"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={isSaving}
              maxLength={40}
              className="font-mono text-[13px]"
            />
            {slugChanged && (
              <p role="alert" className="mt-2 rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Changing the slug breaks shared links and QR codes that still use /{item.short}.
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="edit-expires-input"
                className="text-[12.5px] font-medium text-[#3F3F3B]"
              >
                Expires at <span className="font-normal text-[#8C8C85]">(optional)</span>
              </label>
              {expiresAt && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setExpiresAt('')}
                  className="cursor-pointer text-xs font-medium text-[#0F766E] hover:underline"
                >
                  Clear expiry
                </button>
              )}
            </div>
            <Input
              id="edit-expires-input"
              type="datetime-local"
              value={expiresAt}
              min={getMinDateTimeLocal()}
              onChange={(e) => setExpiresAt(e.target.value)}
              disabled={isSaving}
              className="text-[13px]"
            />
          </div>

          {displayedError && (
            <p
              role="alert"
              className="rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-[#B91C1C]"
            >
              {displayedError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <Button
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={onClose}
              className="min-h-10 sm:min-h-0"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving || unchanged}
              className="min-h-10 sm:min-h-0"
            >
              {isSaving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUrlModal;
