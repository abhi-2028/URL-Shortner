import { Link2 } from 'lucide-react';
import UrlActionsMenu from '../UrlActionsMenu.jsx';
import { formatDate, getLinkStatus, splitShortUrl } from './urlUtils.js';

const UrlTable = ({
  urls,
  copiedId,
  isFetching,
  toggleMutation,
  deleteMutation,
  onCopy,
  onOpenQr,
  onEdit,
  onRequestDelete,
}) => (
  <div
    className={`hidden overflow-hidden rounded-[16px] border border-line bg-white transition-opacity md:block ${
      isFetching ? 'opacity-75' : 'opacity-100'
    }`}
  >
    <table className="w-full table-fixed text-left text-[14px]">
      <thead className="border-b border-line bg-subtle/70 text-[11.5px] font-bold uppercase tracking-[0.06em] text-ink-muted">
        <tr>
          <th className="w-[44%] px-5 py-3 lg:w-[43%]">Link &amp; destination</th>
          <th className="w-[15%] px-4 py-3">Status</th>
          <th className="hidden w-[16%] px-4 py-3 lg:table-cell">Created</th>
          <th className="w-[12%] px-4 py-3 text-right">Clicks</th>
          <th className="w-[18%] px-5 py-3 text-right lg:w-[14%]">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {urls.map((item) => {
          const status = getLinkStatus(item);
          const { host, path } = splitShortUrl(item.shortUrl, item.short);
          const isTogglingThis =
            toggleMutation.isPending && toggleMutation.variables?.id === item.id;
          const isDeletingThis =
            deleteMutation.isPending && deleteMutation.variables === item.id;
          const createdLabel = formatDate(item.createdAt);
          const expiresLabel = formatDate(item.expiresAt);

          return (
            <tr key={item.id} className="h-[79px] transition-colors hover:bg-canvas/70">
              <td className="px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent lg:inline-flex"
                    aria-hidden="true"
                  >
                    <Link2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <a
                      href={item.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.shortUrl}
                      title={item.shortUrl}
                      className="block truncate font-mono text-[14px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {host && <span className="text-ink-subtle">{host}</span>}
                      <span className="font-medium text-accent">{path}</span>
                    </a>
                    <p
                      className="mt-0.5 truncate text-[13px] text-ink-muted"
                      title={item.full}
                    >
                      {item.full}
                    </p>
                    {createdLabel && (
                      <p className="mt-0.5 text-[12px] text-ink-subtle lg:hidden">
                        Created {createdLabel}
                      </p>
                    )}
                    {expiresLabel && (
                      <p className="mt-0.5 text-[12px] text-ink-subtle">
                        {status.isExpired ? 'Expired ' : 'Expires '}
                        {expiresLabel}
                      </p>
                    )}
                  </div>
                </div>
              </td>

              <td className="px-4 py-3.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12.5px] font-medium ${status.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} aria-hidden="true" />
                  {status.label}
                </span>
              </td>

              <td className="hidden px-4 py-3.5 text-[13.5px] text-ink-muted lg:table-cell">
                {createdLabel || '—'}
              </td>

              <td className="px-4 py-3.5 text-right font-mono text-[14px] font-medium tabular-nums text-ink">
                {(Number(item.clicks) || 0).toLocaleString()}
              </td>

              <td className="px-5 py-3.5 text-right">
                <UrlActionsMenu
                  item={item}
                  isCopied={copiedId === item.id}
                  isExpired={status.isExpired}
                  isToggling={isTogglingThis}
                  isDeleting={isDeletingThis}
                  onCopy={() => onCopy(item.shortUrl, item.id)}
                  onOpenQr={() => onOpenQr(item)}
                  onToggleStatus={() =>
                    toggleMutation.mutate({
                      id: item.id,
                      isActive: item.isActive === false,
                    })
                  }
                  onEdit={() => onEdit(item)}
                  onRequestDelete={() => onRequestDelete(item)}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default UrlTable;
