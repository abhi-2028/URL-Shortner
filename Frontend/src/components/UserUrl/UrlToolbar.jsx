import { Loader2, Search, X } from 'lucide-react';

const UrlToolbar = ({
  isFetching,
  isLoading,
  searchInput,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
}) => (
  <div className="flex flex-col gap-3 md:flex-row md:items-center">
    <div className="relative w-full md:flex-1">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchInput}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search by destination or slug"
        aria-label="Search your short URLs"
        maxLength={200}
        className="h-11 w-full rounded-[10px] border border-line bg-white pl-10 pr-10 text-[15px] text-ink placeholder:text-ink-subtle transition-colors hover:border-line-strong focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25 md:text-[14px]"
      />
      {searchInput && (
        <button
          type="button"
          onClick={() => onSearchChange('')}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
        >
          <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      )}
    </div>

    <div className="grid grid-cols-2 gap-2.5 md:flex md:shrink-0 md:items-center">
      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-white px-3 text-[14px] font-medium text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25 md:w-auto"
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
        className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-white px-3 text-[14px] font-medium text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25 md:w-auto"
      >
        <option value="newest">Newest first</option>
        <option value="clicks">Most clicks</option>
        <option value="oldest">Oldest first</option>
      </select>

      {isFetching && !isLoading && (
        <span
          role="status"
          className="col-span-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent md:col-span-1"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Updating…
        </span>
      )}
    </div>
  </div>
);

export default UrlToolbar;
