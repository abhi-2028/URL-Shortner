import { Calendar } from 'lucide-react';
import UrlActionsMenu from './UrlActionsMenu.jsx';
import { formatDate, splitShortUrl } from './UserUrl/urlUtils.js';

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
  const { host, path } = splitShortUrl(item.shortUrl, item.short);

  return (
    <article className="min-w-0 rounded-[16px] border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12.5px] font-medium ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} aria-hidden="true" />
          {status.label}
        </span>
        <span className="tabular-nums font-mono text-[14px] font-medium text-ink">
          {(Number(item.clicks) || 0).toLocaleString()}{' '}
          <span className="font-sans text-[13px] font-normal text-ink-muted">
            {Number(item.clicks) === 1 ? 'click' : 'clicks'}
          </span>
        </span>
      </div>

      <div className="mt-3 min-w-0">
        <a
          href={item.shortUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={item.shortUrl}
          className="block break-all font-mono text-[14.5px] leading-snug hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {host && <span className="text-ink-subtle">{host}</span>}
          <span className="font-medium text-accent">{path}</span>
        </a>
        <p className="mt-1 truncate text-[13px] text-ink-muted" title={item.full}>
          {item.full}
        </p>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div className="min-w-0 space-y-0.5 text-[12.5px] text-ink-subtle">
          {createdLabel && (
            <p className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span>{createdLabel}</span>
            </p>
          )}
          {expiresLabel && (
            <p>
              {status.isExpired ? 'Expired ' : 'Expires '}
              {expiresLabel}
            </p>
          )}
        </div>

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
    </article>
  );
};

export default UrlMobileCard;
