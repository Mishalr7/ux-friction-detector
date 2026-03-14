export default function FrictionAlerts({ report, loading }) {
  const alerts = report?.alerts || [];
  const severityStyles = {
    high: 'border-red-500/30 bg-red-500/10 text-red-300',
    medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    low: 'border-slate-700 bg-slate-800/50 text-slate-300',
  };

  return (
    <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden animate-fade-in">
      <div className="px-5 py-4 border-b border-slate-800">
        <h2 className="font-display font-semibold text-white">Friction alerts</h2>
        <p className="text-sm text-slate-400 mt-0.5">Rage clicks, dead clicks, scroll abandonment</p>
      </div>
      <div className="p-5 space-y-3 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="text-slate-500 text-sm">Loading…</div>
        ) : alerts.length === 0 ? (
          <p className="text-slate-500 text-sm">No alerts. Generate a report after some interactions.</p>
        ) : (
          alerts.map((alert, i) => (
            <div
              key={i}
              className={`rounded-lg border px-4 py-3 text-sm ${severityStyles[alert.severity] || severityStyles.low}`}
            >
              <span className="font-medium capitalize">{alert.type?.replace('_', ' ')}</span>
              <p className="mt-1">{alert.message}</p>
              {alert.elementSelector && (
                <p className="mt-1 text-xs opacity-80">Element: {alert.elementSelector}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
