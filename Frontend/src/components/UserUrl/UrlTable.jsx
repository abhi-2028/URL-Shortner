import { MousePointerClick } from 'lucide-react';
import UrlActionsMenu from '../UrlActionsMenu.jsx';
import { formatDate, getLinkStatus } from './urlUtils.js';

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
    className={`hidden overflow-hidden rounded-[10px] border border-[#E5E5E0] bg-white transition-opacity md:block ${
      isFetching ? 'opacity-75' : 'opacity-100'
    }`}
  >
    <table className="w-full table-fixed divide-y divide-[#E5E5E0] text-left text-sm">
      <thead className="bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B6B65]">
        <tr>
          <th className="w-[47%] px-4 py-2.5 lg:w-[50%]">Short Link &amp; Destination</th>
          <th className="w-[18%] px-4 py-2.5">Status</th>
          <th className="w-[13%] px-4 py-2.5">Clicks</th>
          <th className="w-[22%] px-4 py-2.5 text-right lg:w-[19%]">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#F4F4F2]">
        {urls.map((item) => {
          const status = getLinkStatus(item);
          const isTogglingThis =
            toggleMutation.isPending && toggleMutation.variables?.id === item.id;
          const isDeletingThis =
            deleteMutation.isPending && deleteMutation.variables === item.id;
          const createdLabel = formatDate(item.createdAt);

          return (
            <tr key={item.id} className="transition-colors hover:bg-[#FAFAFA]">
              <td className="px-4 py-3.5">
                <a
                  href={item.shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate font-mono text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#0F766E] hover:underline"
                >
                  {item.shortUrl}
                </a>
                <p className="mt-0.5 truncate text-[12px] text-[#6B6B65]" title={item.full}>
                  {item.full}
                </p>
                {createdLabel && (
                  <p className="mt-0.5 text-[11px] text-[#8C8C85]">Created {createdLabel}</p>
                )}
              </td>

              <td className="px-4 py-3.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-[11.5px] font-medium ${status.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                  {status.label}
                </span>
                {item.expiresAt && (
                  <p className="mt-1 truncate text-[11px] text-[#8C8C85]">
                    {status.isExpired ? 'Exp ' : 'Ends '}
                    {formatDate(item.expiresAt)}
                  </p>
                )}
              </td>

              <td className="px-4 py-3.5">
                <span className="tabular-nums inline-flex items-center gap-1.5 rounded-[5px] border border-[#E5E5E0] bg-[#FAFAFA] px-2 py-0.5 text-[12px] font-medium text-[#3F3F3B]">
                  <MousePointerClick className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                  {item.clicks}
                </span>
              </td>

              <td className="px-4 py-3.5 text-right">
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
