import { ChevronLeft, ChevronRight } from 'lucide-react';

const UrlPagination = ({ page, totalPages, total, onPageChange }) => (
  <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#E5E5E0] bg-white px-3.5 py-2.5 text-xs text-[#6B6B65] sm:flex-row sm:items-center sm:justify-between sm:px-4">
    <span className="tabular-nums text-center sm:text-left">
      Page <span className="font-semibold text-[#0D0D0D]">{page}</span> of{' '}
      <span className="font-semibold text-[#0D0D0D]">{totalPages}</span>
      <span className="text-[#8C8C85]"> &middot; {total} total</span>
    </span>
    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-1.5">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-[7px] border border-[#E5E5E0] bg-white px-3 py-1.5 font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-45 md:min-h-0 md:py-1"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Previous
      </button>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-[7px] border border-[#E5E5E0] bg-white px-3 py-1.5 font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-45 md:min-h-0 md:py-1"
      >
        Next
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);

export default UrlPagination;
