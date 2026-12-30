import { getLinkStatus } from './urlUtils.js';

const UrlStatsStrip = ({ urls, total, hasActiveFilters }) => {
  const activeCount = urls.filter((item) => getLinkStatus(item).label === 'Active').length;
  const pausedOrExpiredCount = urls.length - activeCount;
  const pageClicks = urls.reduce((sum, item) => sum + (Number(item.clicks) || 0), 0);

  const metrics = [
    {
      label: hasActiveFilters ? 'Matching links' : 'Total links',
      value: total,
      hint: hasActiveFilters ? 'Current filter' : 'In your account',
    },
    {
      label: 'Active',
      value: activeCount,
      hint: 'On this page',
      dot: 'bg-emerald-600',
    },
    {
      label: 'Paused / Expired',
      value: pausedOrExpiredCount,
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
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-[#E5E5E0] bg-[#E5E5E0] lg:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="bg-white px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B6B65]">
            {metric.dot && <span className={`h-1.5 w-1.5 rounded-full ${metric.dot}`} />}
            {metric.label}
          </div>
          <div className="tabular-nums mt-1.5 text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#0D0D0D]">
            {metric.value}
          </div>
          <p className="mt-1.5 text-[11px] text-[#8C8C85]">{metric.hint}</p>
        </div>
      ))}
    </div>
  );
};

export default UrlStatsStrip;
