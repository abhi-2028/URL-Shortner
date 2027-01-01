import { useState } from 'react';
import {
  getMinDateTimeLocal,
  normalizeDestinationUrl,
  validateCustomSlug,
  validateExpiryLocal,
} from '../utils/urlValidation.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';
import SidePanel from './ui/SidePanel.jsx';

const toDateTimeLocal = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const EditUrlModal = ({ item, slugPrefix = '', isSaving, errorMessage, onSave, onClose }) => {
  const initialUrl = (item.full || '').trim();
  const initialSlug = (item.short || '').trim();
  const initialExpiry = toDateTimeLocal(item.expiresAt);
  const wasExpired = Boolean(item.expiresAt && new Date(item.expiresAt) <= new Date());

  const [destinationUrl, setDestinationUrl] = useState(item.full || '');
  const [slug, setSlug] = useState(item.short || '');
  const [expiresAt, setExpiresAt] = useState(initialExpiry);
  const [validationError, setValidationError] = useState('');

  const slugChanged = slug.trim() !== initialSlug;
  const unchanged =
    destinationUrl.trim() === initialUrl &&
    slug.trim() === initialSlug &&
    expiresAt === initialExpiry;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSaving || unchanged) return;
    setValidationError('');

    const urlCheck = normalizeDestinationUrl(destinationUrl);
    if (urlCheck.error) {
      setValidationError(urlCheck.error);
      return;
    }

    const slugCheck = validateCustomSlug(slug, { required: true });
    if (slugCheck.error) {
      setValidationError(slugCheck.error);
      return;
    }

    const updates = {};
    if (urlCheck.value !== initialUrl) {
      updates.url = urlCheck.value;
    }
    if (slugCheck.value !== initialSlug) {
      updates.slug = slugCheck.value;
    }
    if (expiresAt !== initialExpiry) {
      if (expiresAt) {
        const expiryCheck = validateExpiryLocal(expiresAt);
        if (expiryCheck.error) {
          setValidationError(expiryCheck.error);
          return;
        }
        updates.expiresAt = new Date(expiresAt).toISOString();
      } else {
        updates.expiresAt = null;
      }
    }

    if (Object.keys(updates).length === 0) return;
    onSave({ id: item.id, updates });
  };

  const displayedError = validationError || errorMessage;

  return (
    <SidePanel
      title="Edit link"
      subtitle={`Editing /${item.short}`}
      ariaLabel="Edit short URL"
      closeLabel="Close edit modal"
      canClose={!isSaving}
      onClose={onClose}
      footer={
        <>
          <Button
            variant="secondary"
            size="lg"
            disabled={isSaving}
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-url-form"
            size="lg"
            disabled={isSaving || unchanged}
            className="flex-[1.3]"
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form id="edit-url-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="edit-url-input"
            className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
          >
            Destination URL
          </label>
          <Input
            id="edit-url-input"
            type="text"
            inputMode="url"
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            disabled={isSaving}
            maxLength={2048}
          />
        </div>

        <div>
          <label
            htmlFor="edit-slug-input"
            className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
          >
            Short slug
          </label>
          <div className="flex h-[52px] items-center overflow-hidden rounded-[10px] border border-line bg-white transition-colors hover:border-line-strong focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
            <span className="flex h-full shrink-0 items-center border-r border-line bg-subtle px-3 font-mono text-[13px] text-ink-muted">
              {slugPrefix ? `${slugPrefix}/` : '/'}
            </span>
            <input
              id="edit-slug-input"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={isSaving}
              maxLength={40}
              className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none disabled:bg-subtle disabled:text-ink-muted"
            />
          </div>
          {slugChanged && (
            <p
              role="alert"
              className="mt-2.5 rounded-[10px] border border-paused/20 bg-paused-soft px-3.5 py-2.5 text-[13px] font-medium leading-snug text-paused"
            >
              Changing the slug breaks shared links and QR codes that still use /{item.short}.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="edit-expires-input"
              className="text-[13.5px] font-medium text-ink-secondary"
            >
              Expires at <span className="font-normal text-ink-subtle">(optional)</span>
            </label>
            {expiresAt && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setExpiresAt('')}
                className="cursor-pointer text-[12.5px] font-medium text-accent hover:underline disabled:opacity-50"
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
            className="text-[14px]"
          />
          <p className="mt-1.5 text-[12.5px] text-ink-muted">
            {wasExpired
              ? item.isActive === false
                ? 'This link is expired and paused. Clear or extend the date to renew it; it will remain paused until you resume it.'
                : 'This link has expired. Clear or extend the date to make it redirect again.'
              : 'Uses your local time zone.'}
          </p>
        </div>

        {displayedError && (
          <p
            role="alert"
            className="rounded-[10px] border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          >
            {displayedError}
          </p>
        )}
      </form>
    </SidePanel>
  );
};

export default EditUrlModal;
