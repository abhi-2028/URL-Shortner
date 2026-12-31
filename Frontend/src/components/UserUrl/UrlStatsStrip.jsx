import { getLinkStatus } from './urlUtils.js';

const UrlStatsStrip = ({ urls, total, hasActiveFilters }) => {
  const activeCount = urls.filter((item) => getLinkStatus(item).label === 'Active').length;
  const pausedCount = urls.filter((item) => getLinkStatus(item).label === 'Paused').length;
  const expiredCount = urls.filter((item) => getLinkStatus(item).label === 'Expired').length;
  const pageClicks = urls.reduce((sum, item) => sum + (Number(item.clicks) || 0), 0);

  const metrics = [
    {
      label: 'Active',
      value: activeCount,
      hint: 'On this page',
      dot: 'bg-emerald-600',
    },
    {
      label: 'Paused',
      value: pausedCount,
      hint: 'On this page',
      dot: 'bg-amber-500',
    },
    {
      label: 'Expired',
      value: expiredCount,
      hint: 'On this page',
      dot: 'bg-amber-500',
    },
    {
      label: 'Clicks',
      value: pageClicks,
      hint: 'On this page',
    },
  ];

  return (
    <div aria-label={hasActiveFilters ? 'Matching links on this page' : 'Links on this page'} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-ink-muted">
      <span className="mr-1 font-bold text-ink">On this page</span>
      {metrics.slice(0, 3).map((metric) => (
        <span key={metric.label} className="inline-flex items-center gap-2 tabular-nums">
          {metric.dot && <span className={`h-2 w-2 rounded-full ${metric.dot}`} />}
          <span>{metric.value} {metric.label.toLowerCase()}</span>
        </span>
      ))}
      <span className="tabular-nums">{pageClicks} clicks</span>
    </div>
  );
};

export default UrlStatsStrip;
