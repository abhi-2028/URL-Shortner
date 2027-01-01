import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_LIMIT } from './urlUtils.js';

const UrlPagination = ({ page, totalPages, total, count = 0, limit = PAGE_LIMIT, onPageChange }) => {
  const start = total === 0 || count === 0 ? 0 : (page - 1) * limit + 1;
  const end = total === 0 || count === 0 ? 0 : Math.min(total, start + count - 1);

  return (
    <div className="flex flex-col gap-3 rounded-[16px] border border-line bg-white px-4 py-3.5 text-[13.5px] text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <span className="tabular-nums text-center sm:text-left">
        {total === 0 ? (
          '0 links'
        ) : (
          <>
            <span className="font-bold text-ink">
              {start}–{end}
            </span>{' '}
            of <span className="font-bold text-ink">{total}</span>{' '}
            {total === 1 ? 'link' : 'links'}
          </>
        )}
      </span>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-[10px] border border-line bg-white px-3.5 font-display text-[13.5px] font-bold text-ink transition-colors hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          Previous
        </button>

        <span className="tabular-nums px-2 font-mono text-[13px] text-ink-secondary">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-[10px] border border-line bg-white px-3.5 font-display text-[13.5px] font-bold text-ink transition-colors hover:border-line-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default UrlPagination;
