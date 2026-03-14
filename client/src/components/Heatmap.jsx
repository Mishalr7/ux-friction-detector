import { useMemo } from 'react';

export default function Heatmap({ report, loading }) {
  const zones = useMemo(() => {
    const list = report?.highInteractionZones || [];
    const max = Math.max(1, ...list.map((z) => z.count));
    return list.slice(0, 50).map((z) => ({ ...z, intensity: Math.round((z.count / max) * 100) }));
  }, [report]);

  if (loading) {
    return (
      <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6">
        <h2 className="font-display font-semibold text-white mb-2">Click heatmap</h2>
        <p className="text-slate-500 text-sm">Loading…</p>
      </div>
    );
  }

  if (zones.length === 0) {
    return (
      <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6">
        <h2 className="font-display font-semibold text-white mb-2">Click heatmap</h2>
        <p className="text-slate-500 text-sm">Generate a report after interactions to see hot zones.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden animate-fade-in">
      <div className="px-5 py-4 border-b border-slate-800">
        <h2 className="font-display font-semibold text-white">Click heatmap</h2>
        <p className="text-sm text-slate-400 mt-0.5">High interaction zones (relative position)</p>
      </div>
      <div className="p-5">
        <div className="relative w-full aspect-video max-w-4xl mx-auto bg-slate-800 rounded-xl overflow-hidden">
          {zones.map((zone, i) => (
            <div
              key={i}
              className="absolute rounded-full pointer-events-none transition-transform"
              style={{
                left: `${Math.min(90, (zone.x / 1200) * 100)}%`,
                top: `${Math.min(85, (zone.y / 800) * 100)}%`,
                width: 24,
                height: 24,
                marginLeft: -12,
                marginTop: -12,
                backgroundColor: `rgba(139, 92, 246, ${0.3 + (zone.intensity / 100) * 0.7})`,
                border: '2px solid rgba(139, 92, 246, 0.8)',
              }}
              title={`${zone.count} clicks`}
            />
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
          <span>Low</span>
          <div className="flex-1 h-3 rounded-full bg-gradient-to-r from-violet-900 to-violet-500 max-w-xs" />
          <span>High</span>
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {zones.slice(0, 8).map((z, i) => (
            <div key={i} className="text-xs text-slate-400 bg-slate-800 rounded px-2 py-1">
              ({z.x}, {z.y}) — {z.count} clicks
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
