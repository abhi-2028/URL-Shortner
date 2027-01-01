import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AlertCircle, Link2, Plus, RefreshCw, SearchX } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard.js';
import Toast from './Toast.jsx';
import UrlListMobile from './UserUrl/UrlListMobile.jsx';
import UrlPagination from './UserUrl/UrlPagination.jsx';
import UrlStatsStrip from './UserUrl/UrlStatsStrip.jsx';
import UrlTable from './UserUrl/UrlTable.jsx';
import UrlToolbar from './UserUrl/UrlToolbar.jsx';
import { getSafeShortHost } from './UserUrl/urlUtils.js';
import { useUrlMutations } from './UserUrl/useUrlMutations.js';
import { useUserUrls } from './UserUrl/useUserUrls.js';
import Button from './ui/Button.jsx';

const DeleteUrlModal = lazy(() => import('./DeleteUrlModal.jsx'));
const EditUrlModal = lazy(() => import('./EditUrlModal.jsx'));
const QrCodeModal = lazy(() => import('./QrCodeModal.jsx'));

const UserUrl = ({ onCreate, bannerSlot, onMetaChange, onItemUpdated, onItemDeleted }) => {
  const [copiedId, setCopiedId] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const copyTimerRef = useRef(null);
  const pendingDeleteFocusRef = useRef(false);

  const {
    urls,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    setPage,
    hasActiveFilters,
    resetFilters,
  } = useUserUrls();

  const shortHost = getSafeShortHost(urls);

  useEffect(() => {
    onMetaChange?.({
      total: pagination.total,
      hasActiveFilters,
      isLoading,
      isError,
      shortHost,
    });
  }, [pagination.total, hasActiveFilters, isLoading, isError, shortHost, onMetaChange]);

  const lastDeletedItemRef = useRef(null);

  const {
    editingItem,
    setEditingItem,
    deletingItem,
    setDeletingItem,
    toast,
    showToast,
    dismissToast,
    toggleMutation,
    editMutation,
    deleteMutation,
  } = useUrlMutations({
    onItemUpdated,
    onItemDeleted: (deletedId) => {
      onItemDeleted?.(deletedId, lastDeletedItemRef.current);
      lastDeletedItemRef.current = null;
      pendingDeleteFocusRef.current = true;
    },
  });

  useEffect(() => {
    if (!pendingDeleteFocusRef.current || isFetching) return;
    pendingDeleteFocusRef.current = false;
    requestAnimationFrame(() => {
      const nextTrigger = document.querySelector('[data-more-trigger]');
      if (nextTrigger instanceof HTMLElement) {
        nextTrigger.focus();
      } else {
        document.getElementById('links-heading')?.focus();
      }
    });
  }, [urls, isFetching]);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const handleCopy = async (shortUrl, id) => {
    const result = await copyToClipboard(shortUrl);
    if (result.ok) {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedId(id);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
      showToast('Short link copied to clipboard.');
    } else {
      showToast(result.error, 'error');
    }
  };

  const handleEditOpen = (item) => {
    editMutation.reset();
    setEditingItem(item);
  };

  const handleDeleteOpen = (item) => {
    deleteMutation.reset();
    setDeletingItem(item);
  };

  return (
    <section id="links" className="space-y-4">
      {!isLoading && !isError && (
        <UrlStatsStrip urls={urls} hasActiveFilters={hasActiveFilters} />
      )}

      {bannerSlot}

      <UrlToolbar
        isLoading={isLoading}
        isFetching={isFetching}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {isLoading ? (
        <div className="space-y-3 rounded-[16px] border border-line bg-white p-5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-[52px] animate-pulse rounded-[10px] bg-subtle"
              aria-hidden="true"
            />
          ))}
          <p className="sr-only">Loading your URLs…</p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-[16px] border border-danger/20 bg-white p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-danger-soft text-danger">
              <AlertCircle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-[17px] font-bold text-ink">
                Could not load your links
              </h2>
              <p className="mt-1 text-[14px] text-ink-muted">
                {error?.message || 'Check your connection and try again.'}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="md" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : urls.length === 0 ? (
        <div className="rounded-[16px] border border-line bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] bg-accent-soft text-accent">
            {hasActiveFilters ? (
              <SearchX className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Link2 className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            )}
          </div>
          <h2 className="mt-4 font-display text-[20px] font-bold tracking-[-0.02em] text-ink">
            {hasActiveFilters ? 'No matching links' : 'No short links yet'}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[14.5px] text-ink-muted">
            {hasActiveFilters
              ? 'Try a different search term or reset your active filters.'
              : 'Create your first short link to start managing destinations, expiry dates and QR codes.'}
          </p>
          {hasActiveFilters ? (
            <Button variant="secondary" size="md" onClick={resetFilters} className="mt-5">
              Reset filters
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={(e) => onCreate?.(e)}
              className="mt-5"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Create your first link
            </Button>
          )}
        </div>
      ) : (
        <>
          <UrlListMobile
            urls={urls}
            copiedId={copiedId}
            isFetching={isFetching}
            toggleMutation={toggleMutation}
            deleteMutation={deleteMutation}
            onCopy={handleCopy}
            onOpenQr={setQrItem}
            onEdit={handleEditOpen}
            onRequestDelete={handleDeleteOpen}
          />

          <UrlTable
            urls={urls}
            copiedId={copiedId}
            isFetching={isFetching}
            toggleMutation={toggleMutation}
            deleteMutation={deleteMutation}
            onCopy={handleCopy}
            onOpenQr={setQrItem}
            onEdit={handleEditOpen}
            onRequestDelete={handleDeleteOpen}
          />

          <UrlPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            count={urls.length}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </>
      )}

      {qrItem && (
        <Suspense fallback={null}>
          <QrCodeModal
            url={qrItem.shortUrl}
            filename={`${qrItem.short}-qr.png`}
            onClose={() => setQrItem(null)}
          />
        </Suspense>
      )}

      {editingItem && (
        <Suspense fallback={null}>
          <EditUrlModal
            item={editingItem}
            slugPrefix={shortHost}
            isSaving={editMutation.isPending}
            errorMessage={editMutation.isError ? editMutation.error.message : ''}
            onSave={({ id, updates }) => editMutation.mutate({ id, updates })}
            onClose={() => setEditingItem(null)}
          />
        </Suspense>
      )}

      {deletingItem && (
        <Suspense fallback={null}>
          <DeleteUrlModal
            item={deletingItem}
            isDeleting={deleteMutation.isPending}
            errorMessage={deleteMutation.isError ? deleteMutation.error.message : ''}
            onConfirm={() => {
              lastDeletedItemRef.current = deletingItem;
              deleteMutation.mutate(deletingItem.id);
            }}
            onClose={() => setDeletingItem(null)}
          />
        </Suspense>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </section>
  );
};

export default UserUrl;
