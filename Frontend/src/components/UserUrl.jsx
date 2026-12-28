import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, MousePointerClick, Search, X } from 'lucide-react';
import { getAllUserUrls } from '../api/user.api.js';
import { deleteShortUrl, toggleShortUrlStatus, updateShortUrl } from '../api/shortUrl.api.js';
import Toast from './Toast.jsx';
import UrlActionsMenu from './UrlActionsMenu.jsx';
import UrlMobileCard from './UrlMobileCard.jsx';

const DeleteUrlModal = lazy(() => import('./DeleteUrlModal.jsx'));
const EditUrlModal = lazy(() => import('./EditUrlModal.jsx'));
const QrCodeModal = lazy(() => import('./QrCodeModal.jsx'));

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

const formatDate = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const UserUrl = () => {
  const [copiedId, setCopiedId] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [qrItem, setQrItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);
  const queryClient = useQueryClient();

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: [
      'userUrls',
      { search: debouncedSearch, status: statusFilter, sort: sortBy, page, limit: PAGE_LIMIT },
    ],
    queryFn: () =>
      getAllUserUrls({
        search: debouncedSearch,
        status: statusFilter,
        sort: sortBy,
        page,
        limit: PAGE_LIMIT,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 30000,
    staleTime: 0,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => toggleShortUrlStatus(id, isActive),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast(variables.isActive ? 'Short link resumed.' : 'Short link paused.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not update link status.', 'error');
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, updates }) => updateShortUrl(id, updates),
    onSuccess: () => {
      setEditingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast('Short link updated.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not update short link.', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShortUrl,
    onSuccess: () => {
      setDeletingItem(null);
      queryClient.invalidateQueries({ queryKey: ['userUrls'] });
      showToast('Short link deleted.');
    },
    onError: (err) => {
      showToast(err.message || 'Could not delete short link.', 'error');
    },
  });

  const handleCopy = async (shortUrl, id) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedId(id);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 2000);
      showToast('Short link copied to clipboard.');
    } catch {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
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

  const hasActiveFilters = Boolean(debouncedSearch) || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <section className="mt-7 space-y-4 border-t border-slate-200 pt-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Your URLs</h2>
            {!isLoading && !isError && (
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                {pagination.total}
              </span>
            )}
          </div>
          {isFetching && !isLoading && (
            <span className="text-xs font-medium text-indigo-600">Updating...</span>
          )}
        </div>

        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="relative w-full md:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by URL or slug..."
              aria-label="Search your short URLs"
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 md:min-h-0 md:py-1.5"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-10 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 md:min-h-0 md:w-auto md:py-1.5"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="expired">Expired</option>
            </select>

            <select
              aria-label="Sort links"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="min-h-10 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 md:min-h-0 md:w-auto md:py-1.5"
            >
              <option value="newest">Newest first</option>
              <option value="clicks">Most clicks</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading your URLs...</p>
      ) : isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          Error loading your URLs: {error.message}
        </div>
      ) : urls.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
          <p>
            {hasActiveFilters
              ? 'No URLs matched your search or filter.'
              : "You haven't created any shortened URLs yet."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 cursor-pointer rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {urls.map((item) => {
              const status = getLinkStatus(item);
              const isTogglingThis =
                toggleMutation.isPending && toggleMutation.variables?.id === item.id;
              const isDeletingThis =
                deleteMutation.isPending && deleteMutation.variables === item.id;

              return (
                <UrlMobileCard
                  key={item.id}
                  item={item}
                  status={status}
                  isCopied={copiedId === item.id}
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
              );
            })}
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:block">
            <table className="w-full table-fixed divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-[48%] px-4 py-2.5 lg:w-[52%]">Short Link &amp; Destination</th>
                  <th className="w-[18%] px-4 py-2.5">Status</th>
                  <th className="w-[13%] px-4 py-2.5">Clicks</th>
                  <th className="w-[21%] px-4 py-2.5 text-right lg:w-[17%]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {urls.map((item) => {
                  const status = getLinkStatus(item);
                  const isTogglingThis =
                    toggleMutation.isPending && toggleMutation.variables?.id === item.id;
                  const isDeletingThis =
                    deleteMutation.isPending && deleteMutation.variables === item.id;
                  const createdLabel = formatDate(item.createdAt);

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="px-4 py-3">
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
                        {createdLabel && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Created {createdLabel}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                          {status.label}
                        </span>
                        {item.expiresAt && (
                          <p className="mt-1 truncate text-[11px] text-slate-500">
                            {status.isExpired ? 'Exp ' : 'Ends '}
                            {formatDate(item.expiresAt)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          <MousePointerClick className="h-3 w-3 text-indigo-500" />
                          {item.clicks}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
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

          <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <span className="text-center sm:text-left">
              Page <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
              <span className="font-semibold text-slate-900">{pagination.totalPages}</span>
              <span className="text-slate-400"> &middot; {pagination.total} total</span>
            </span>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-0 md:py-1"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-0 md:py-1"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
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

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </section>
  );
};

export default UserUrl;
