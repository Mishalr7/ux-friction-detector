import { useEffect } from 'react';

export default function AISuggestions({ suggestions, loading, onLoad }) {
  useEffect(() => {
    if (suggestions.length === 0 && !loading) onLoad?.();
  }, []);

  return (
    <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden animate-fade-in">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-white">AI UX suggestions</h2>
          <p className="text-sm text-slate-400 mt-0.5">Powered by Groq</p>
        </div>
        <button
          onClick={onLoad}
          disabled={loading}
          className="text-sm text-violet-400 hover:text-violet-300 font-medium disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>
      <div className="p-5 space-y-3 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="text-slate-500 text-sm">Loading suggestions…</div>
        ) : suggestions.length === 0 ? (
          <p className="text-slate-500 text-sm">
            Generate a friction report first, then refresh. Add GROQ_API_KEY in server/.env for AI suggestions.
          </p>
        ) : (
          suggestions.map((s, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm"
            >
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-500/20 text-violet-300 flex items-center justify-center text-xs font-semibold">
                {i + 1}
              </span>
              <p className="text-slate-300">{s}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
