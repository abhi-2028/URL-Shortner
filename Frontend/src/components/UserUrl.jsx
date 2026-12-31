import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link2, SearchX } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard.js';
import Toast from './Toast.jsx';
import UrlListMobile from './UserUrl/UrlListMobile.jsx';
import UrlPagination from './UserUrl/UrlPagination.jsx';
import UrlStatsStrip from './UserUrl/UrlStatsStrip.jsx';
import UrlTable from './UserUrl/UrlTable.jsx';
import UrlToolbar from './UserUrl/UrlToolbar.jsx';
import { useUrlMutations } from './UserUrl/useUrlMutations.js';
import { useUserUrls } from './UserUrl/useUserUrls.js';
import Button from './ui/Button.jsx';

const DeleteUrlModal = lazy(() => import('./DeleteUrlModal.jsx'));
const EditUrlModal = lazy(() => import('./EditUrlModal.jsx'));
const QrCodeModal = lazy(() => import('./QrCodeModal.jsx'));

const UserUrl = ({ onCreate }) => {
  const [copiedId, setCopiedId] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const copyTimerRef = useRef(null);

  const {
    urls,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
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
  } = useUrlMutations();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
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
    <section id="links" className="space-y-5">
      {!isLoading && !isError && (
        <UrlStatsStrip
          urls={urls}
          total={pagination.total}
          hasActiveFilters={hasActiveFilters}
        />
      )}

      <UrlToolbar
        total={pagination.total}
        isLoading={isLoading}
        isError={isError}
        isFetching={isFetching}
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {isLoading ? (
        <div className="space-y-2.5 rounded-[10px] border border-[#E5E5E0] bg-white p-5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-12 animate-pulse rounded-[7px] bg-[#F4F4F2]"
              aria-hidden="true"
            />
          ))}
          <p className="sr-only">Loading your URLs...</p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-[10px] border border-red-200 bg-red-50 p-4 text-[13.5px] text-[#991B1B]"
        >
          Error loading your URLs: {error.message}
        </div>
      ) : urls.length === 0 ? (
        <div className="rounded-[10px] border border-dashed border-[#D1D1CA] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-[#FAFAFA] text-[#6B6B65]">
            {hasActiveFilters ? (
              <SearchX className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Link2 className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <h3 className="mt-3 text-[14.5px] font-semibold text-[#0D0D0D]">
            {hasActiveFilters ? 'No matching links' : 'No short links yet'}
          </h3>
          <p className="mx-auto mt-1 max-w-xs text-[13px] text-[#6B6B65]">
            {hasActiveFilters
              ? 'Try a different search term or reset your active filters.'
              : 'Paste a URL in the composer above to create your first Shortli link.'}
          </p>
          {hasActiveFilters ? (
            <Button variant="secondary" size="sm" onClick={resetFilters} className="mt-4">
              Reset filters
            </Button>
          ) : (
            <button
              type="button"
              onClick={() => onCreate?.({ currentTarget: document.activeElement })}
              className="mt-4 inline-flex h-8 items-center justify-center rounded-[7px] border border-[#E5E5E0] bg-white px-3.5 text-[12.5px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2]"
            >
              Create your first link
            </button>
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
            onConfirm={() => deleteMutation.mutate(deletingItem.id)}
            onClose={() => setDeletingItem(null)}
          />
        </Suspense>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </section>
  );
};

export default UserUrl;
