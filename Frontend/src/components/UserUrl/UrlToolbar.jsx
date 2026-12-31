import { Loader2, Search, X } from 'lucide-react';

const UrlToolbar = ({
  total,
  isLoading,
  isError,
  isFetching,
  searchInput,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
}) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
          Your links
        </h2>
        {!isLoading && !isError && (
          <span className="tabular-nums rounded-[5px] border border-[#E5E5E0] bg-[#F4F4F2] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[#3F3F3B]">
            {total}
          </span>
        )}
      </div>
      {isFetching && !isLoading && (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Updating...
        </span>
      )}
    </div>

    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <div className="relative w-full md:flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8C85]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by destination or slug"
          aria-label="Search your short URLs"
          className="h-10 w-full rounded-[8px] border border-[#E5E5E0] bg-white pl-9 pr-9 text-sm text-[#0D0D0D] placeholder:text-[#8C8C85] transition-colors hover:border-[#D1D1CA] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 md:h-9 md:text-[13.5px]"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] text-[#6B6B65] hover:bg-[#F4F4F2] hover:text-[#0D0D0D]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0">
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="h-10 w-full cursor-pointer rounded-[8px] border border-[#E5E5E0] bg-white px-2.5 text-[12.5px] font-medium text-[#3F3F3B] transition-colors hover:border-[#D1D1CA] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 md:h-9 md:w-auto"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="expired">Expired</option>
        </select>

        <select
          aria-label="Sort links"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="h-10 w-full cursor-pointer rounded-[8px] border border-[#E5E5E0] bg-white px-2.5 text-[12.5px] font-medium text-[#3F3F3B] transition-colors hover:border-[#D1D1CA] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 md:h-9 md:w-auto"
        >
          <option value="newest">Newest first</option>
          <option value="clicks">Most clicks</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
    </div>
  </div>
);

export default UrlToolbar;
