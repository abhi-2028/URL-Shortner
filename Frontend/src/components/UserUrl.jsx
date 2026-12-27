import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, MousePointerClick, Search, Trash2, X } from 'lucide-react';
import { getAllUserUrls } from '../api/user.api.js';
import { deleteShortUrl, toggleShortUrlStatus, updateShortUrl } from '../api/shortUrl.api.js';
import EditUrlModal from './EditUrlModal.jsx';
import QrCodeModal from './QrCodeModal.jsx';
import UrlActionsMenu from './UrlActionsMenu.jsx';

const PAGE_LIMIT = 5;

const getLinkStatus = (item) => {
  if (item.expiresAt && new Date(item.expiresAt) <= new Date()) {
    return {
      label: 'Expired',
      dotClass: 'bg-amber-500',
      badgeClass: 'bg-amber-50 text-amber-700 ring-amber-200/80',
      isExpired: true,
    };
  }
  if (item.isActive === false) {
    return {
      label: 'Paused',
      dotClass: 'bg-slate-400',
      badgeClass: 'bg-slate-100 text-slate-600 ring-slate-200',
      isExpired: false,
    };
  }
  return {
    label: 'Active',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    isExpired: false,
  };
};

const UserUrl = () => {
  const [copiedId, setCopiedId] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [qrItem, setQrItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const queryClient = useQueryClient();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: ['userUrls', { search: debouncedSearch, page, limit: PAGE_LIMIT }],
    queryFn: () => getAllUserUrls({ search: debouncedSearch, page, limit: PAGE_LIMIT }),
    placeholderData: keepPreviousData,
    refetchInterval: 30000,
    staleTime: 0,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => toggleShortUrlStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, updates }) => updateShortUrl(id, updates),
    onSuccess: () => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShortUrl,
    onSuccess: () => {
      setDeletingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
    },
  });

  const handleCopy = async (shortUrl, id) => {
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const urls = data?.urls || [];
  const pagination = data?.pagination || {
    page,
    limit: PAGE_LIMIT,
    total: urls.length,
    totalPages: 1,
  };

  useEffect(() => {
    if (page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [page, pagination.totalPages]);

  const mutationError =
    (toggleMutation.isError && `Could not update status: ${toggleMutation.error.message}`) ||
    (deleteMutation.isError &&
      !deletingItem &&
      `Could not delete the short URL: ${deleteMutation.error.message}`) ||
    '';

  return (
    <section className="mt-8 space-y-3.5 border-t border-slate-200 pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Your URLs</h2>
          {!isLoading && !isError && (
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {pagination.total}
            </span>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by URL or slug..."
            aria-label="Search your short URLs"
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading your URLs...</p>
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Error loading your URLs: {error.message}
        </div>
      ) : urls.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
          {debouncedSearch
            ? `No URLs matched "${debouncedSearch}".`
            : "You haven't created any shortened URLs yet."}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          {mutationError && (
            <p
              role="alert"
              className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
            >
              {mutationError}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Short Link &amp; Destination</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Clicks</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {urls.map((item) => {
                  const status = getLinkStatus(item);
                  const isTogglingThis =
                    toggleMutation.isPending && toggleMutation.variables?.id === item.id;
                  const isDeletingThis =
                    deleteMutation.isPending && deleteMutation.variables === item.id;

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="max-w-xs px-4 py-3 sm:max-w-md">
                        <a
                          href={item.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block truncate text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                          {item.shortUrl}
                        </a>
                        <p className="mt-0.5 truncate text-xs text-slate-500" title={item.full}>
                          {item.full}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                          {status.label}
                        </span>
                        {item.expiresAt && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            {status.isExpired ? 'Expired ' : 'Exp '}
                            {new Date(item.expiresAt).toLocaleDateString()}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          <MousePointerClick className="h-3 w-3 text-indigo-500" />
                          {item.clicks}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <UrlActionsMenu
                          item={item}
                          isCopied={copiedId === item.id}
                          isExpired={status.isExpired}
                          isToggling={isTogglingThis}
                          isDeleting={isDeletingThis}
                          onCopy={() => handleCopy(item.shortUrl, item.id)}
                          onOpenQr={() => setQrItem(item)}
                          onToggleStatus={() =>
                            toggleMutation.mutate({
                              id: item.id,
                              isActive: item.isActive === false,
                            })
                          }
                          onEdit={() => {
                            editMutation.reset();
                            setEditingItem(item);
                          }}
                          onRequestDelete={() => {
                            deleteMutation.reset();
                            setDeletingItem(item);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
            <span>
              Page <span className="font-medium text-slate-900">{pagination.page}</span> of{' '}
              <span className="font-medium text-slate-900">{pagination.totalPages}</span>
              {isFetching && ' · Updating...'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {qrItem && (
        <QrCodeModal
          url={qrItem.shortUrl}
          filename={`${qrItem.short}-qr.png`}
          onClose={() => setQrItem(null)}
        />
      )}

      {editingItem && (
        <EditUrlModal
          item={editingItem}
          isSaving={editMutation.isPending}
          errorMessage={editMutation.isError ? editMutation.error.message : ''}
          onSave={({ id, updates }) => editMutation.mutate({ id, updates })}
          onClose={() => setEditingItem(null)}
        />
      )}

      {deletingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete short URL"
          onClick={() => !deleteMutation.isPending && setDeletingItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Trash2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900">Delete short URL?</h3>
                <p className="mt-1 text-xs text-slate-600">
                  This permanently deletes{' '}
                  <span className="font-medium text-slate-900">/{deletingItem.short}</span> and
                  stops all redirects.
                </p>
              </div>
            </div>

            {deleteMutation.isError && (
              <p role="alert" className="mt-3 rounded-md bg-red-50 p-2.5 text-xs text-red-700">
                {deleteMutation.error.message}
              </p>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => setDeletingItem(null)}
                className="cursor-pointer rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingItem.id)}
                className="cursor-pointer rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default UserUrl;
