import { Calendar, MousePointerClick } from 'lucide-react';
import UrlActionsMenu from './UrlActionsMenu.jsx';

const formatShortDate = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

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
  const createdLabel = formatShortDate(item.createdAt);
  const expiresLabel = formatShortDate(item.expiresAt);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-indigo-200">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <a
            href={item.shortUrl}
            target="_blank"
            rel="noreferrer"
            className="block truncate text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            {item.shortUrl}
          </a>
          <p className="mt-1 truncate text-xs text-slate-500" title={item.full}>
            {item.full}
          </p>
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
            {status.label}
          </span>

          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            <MousePointerClick className="h-3 w-3 text-indigo-500" />
            {item.clicks} {item.clicks === 1 ? 'click' : 'clicks'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
          {createdLabel && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-slate-400" />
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
