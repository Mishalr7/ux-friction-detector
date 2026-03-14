export default function StatsCards({ stats, report, loadingReport }) {
  const cards = [
    {
      label: 'Total interactions',
      value: stats?.totalInteractions ?? '—',
      sub: 'Clicks + scrolls + moves',
    },
    {
      label: 'Total clicks',
      value: stats?.totalClicks ?? '—',
      sub: 'Click events',
    },
    {
      label: 'Unique sessions',
      value: stats?.uniqueSessions ?? '—',
      sub: 'Session count',
    },
    {
      label: 'Friction alerts',
      value: loadingReport ? '…' : (report?.alerts?.length ?? 0),
      sub: 'Rage, dead clicks, scroll',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div
          key={i}
          className="bg-slate-900/50 rounded-xl border border-slate-800 p-5 animate-slide-up"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <p className="text-sm font-medium text-slate-400">{card.label}</p>
          <p className="mt-1 text-2xl font-display font-bold text-white">{card.value}</p>
          <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
