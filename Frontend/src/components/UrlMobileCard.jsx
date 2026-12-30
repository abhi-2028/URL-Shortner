import { Calendar, MousePointerClick } from 'lucide-react';
import UrlActionsMenu from './UrlActionsMenu.jsx';
import { formatDate } from './UserUrl/urlUtils.js';

const UrlMobileCard = ({
  item,
  status,
  isCopied,
  isToggling,
  isDeleting,
  onCopy,
  onOpenQr,
  onToggleStatus,
  onEdit,
  onRequestDelete,
}) => {
  const createdLabel = formatDate(item.createdAt);
  const expiresLabel = formatDate(item.expiresAt);

  return (
    <article className="min-w-0 rounded-[10px] border border-[#E5E5E0] bg-white p-3.5 transition-colors hover:border-[#D1D1CA]">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-[11.5px] font-medium ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>

        <UrlActionsMenu
          item={item}
          isCopied={isCopied}
          isExpired={status.isExpired}
          isToggling={isToggling}
          isDeleting={isDeleting}
          onCopy={onCopy}
          onOpenQr={onOpenQr}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onRequestDelete={onRequestDelete}
        />
      </div>

      <div className="mt-2.5 min-w-0">
        <a
          href={item.shortUrl}
          target="_blank"
          rel="noreferrer"
          className="block truncate font-mono text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#0F766E] hover:underline"
        >
          {item.shortUrl}
        </a>
        <p className="mt-1 truncate text-[12px] text-[#6B6B65]" title={item.full}>
          {item.full}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F4F2] pt-2.5">
        <span className="tabular-nums inline-flex items-center gap-1.5 rounded-[5px] border border-[#E5E5E0] bg-[#FAFAFA] px-2 py-0.5 text-[12px] font-medium text-[#3F3F3B]">
          <MousePointerClick className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
          {item.clicks} {item.clicks === 1 ? 'click' : 'clicks'}
        </span>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#8C8C85]">
          {createdLabel && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {createdLabel}
            </span>
          )}
          {expiresLabel && (
            <span>
              &middot; {status.isExpired ? 'Exp' : 'Ends'} {expiresLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default UrlMobileCard;
