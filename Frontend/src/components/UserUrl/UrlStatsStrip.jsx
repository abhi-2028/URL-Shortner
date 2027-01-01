import { getLinkStatus } from './urlUtils.js';

const UrlStatsStrip = ({ urls, hasActiveFilters }) => {
  const counts = urls.reduce(
    (acc, item) => {
      const status = getLinkStatus(item);
      if (status.label === 'Active') acc.active += 1;
      else if (status.label === 'Paused') acc.paused += 1;
      else acc.expired += 1;
      acc.clicks += Number(item.clicks) || 0;
      return acc;
    },
    { active: 0, paused: 0, expired: 0, clicks: 0 },
  );

  return (
    <div
      aria-label={hasActiveFilters ? 'Matching links on this page' : 'Links on this page'}
      className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-ink-muted"
    >
      <span className="font-bold text-ink">On this page</span>
      <span className="inline-flex items-center gap-2 tabular-nums">
        <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
        <span>{counts.active} active</span>
      </span>
      <span className="inline-flex items-center gap-2 tabular-nums">
        <span className="h-2 w-2 rounded-full bg-[#B78B1E]" aria-hidden="true" />
        <span>{counts.paused} paused</span>
      </span>
      <span className="inline-flex items-center gap-2 tabular-nums">
        <span className="h-2 w-2 rounded-full bg-expired" aria-hidden="true" />
        <span>{counts.expired} expired</span>
      </span>
      <span className="tabular-nums font-medium text-ink-secondary">
        {counts.clicks.toLocaleString()} {counts.clicks === 1 ? 'click' : 'clicks'}
      </span>
    </div>
  );
};

export default UrlStatsStrip;
