import { useState, useEffect, useCallback } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import StatsCards from './StatsCards';
import FrictionAlerts from './FrictionAlerts';
import Heatmap from './Heatmap';
import AISuggestions from './AISuggestions';

const API = '/api';

const CHART_COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe'];

export default function Dashboard({ websiteId: propWebsiteId, websiteName: propWebsiteName }) {
  const outletContext = useOutletContext?.();
  const selectedId = outletContext?.selectedId ?? propWebsiteId;
  const selectedWebsite = outletContext?.selectedWebsite;
  const websiteId = selectedId ?? propWebsiteId;
  const websiteName = selectedWebsite?.name ?? selectedWebsite?.domain ?? propWebsiteName ?? 'Website';

  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchStats = useCallback(() => {
    if (!websiteId) return;
    fetch(`${API}/events/stats?websiteId=${websiteId}`)
      .then((res) => res.json())
      .then(setStats)
      .catch(() => setStats({ totalInteractions: 0, totalClicks: 0, totalScrolls: 0, uniqueSessions: 0 }));
  }, [websiteId]);

  const fetchReport = useCallback(() => {
    if (!websiteId) return;
    setLoadingReport(true);
    fetch(`${API}/friction/report/${websiteId}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setReport)
      .catch(() => setReport(null))
      .finally(() => setLoadingReport(false));
  }, [websiteId]);

  const fetchSuggestions = useCallback(() => {
    if (!websiteId) return;
    setLoadingSuggestions(true);
    fetch(`${API}/suggestions/${websiteId}`)
      .then((res) => res.json())
      .then((data) => setSuggestions(data.suggestions || []))
      .catch(() => setSuggestions([]))
      .finally(() => setLoadingSuggestions(false));
  }, [websiteId]);

  const generateReport = useCallback(() => {
    if (!websiteId) return;
    setGenerating(true);
    fetch(`${API}/friction/report/${websiteId}/generate?hours=24`, { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        setReport(data);
        fetchSuggestions();
      })
      .finally(() => setGenerating(false));
  }, [websiteId]);

  useEffect(() => {
    fetchStats();
    const t = setInterval(fetchStats, 10000);
    return () => clearInterval(t);
  }, [fetchStats]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const chartData = stats
    ? [
        { name: 'Clicks', value: stats.totalClicks, fill: CHART_COLORS[0] },
        { name: 'Scrolls', value: stats.totalScrolls, fill: CHART_COLORS[1] },
        { name: 'Sessions', value: stats.uniqueSessions, fill: CHART_COLORS[2] },
      ]
    : [];

  if (!websiteId) {
    return (
      <div className="p-8 text-slate-400">
        No website selected. Create a project from the <Link to="/" className="text-violet-400 hover:underline">landing page</Link> or select one in the sidebar.
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <header className="border-b border-slate-800 bg-slate-900/30 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-lg text-white">Dashboard</h1>
              <p className="text-sm text-slate-400 mt-0.5">{websiteName}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={websiteId ? `/app/script/${websiteId}` : '/app/script'}
                className="text-sm text-slate-400 hover:text-white font-medium transition"
              >
                Get script →
              </Link>
              <a
                href="http://localhost:3001/demo/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-white font-medium transition"
              >
                Demo site →
              </a>
              <button
                onClick={() => {
                  generateReport();
                  setTimeout(fetchReport, 500);
                }}
                disabled={generating}
                className="px-4 py-2 rounded-lg bg-violet-500 text-white text-sm font-medium hover:bg-violet-600 disabled:opacity-50 transition"
              >
                {generating ? 'Generating…' : 'Generate report'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6">
        <StatsCards stats={stats} report={report} loadingReport={loadingReport} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h2 className="font-display font-semibold text-white">Interactions breakdown</h2>
              <p className="text-sm text-slate-400 mt-0.5">Clicks, scrolls, and sessions</p>
            </div>
            <div className="p-5 h-64">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                  No data yet. Install the tracking script or use the demo site.
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h2 className="font-display font-semibold text-white">UX Health Score</h2>
              <p className="text-sm text-slate-400 mt-0.5">0–100 based on friction signals</p>
            </div>
            <div className="p-5 flex flex-col items-center justify-center h-64">
              {loadingReport ? (
                <div className="animate-pulse text-slate-500">Loading report…</div>
              ) : report?.uxHealthScore != null ? (
                <>
                  <div
                    className={`text-5xl font-display font-bold ${
                      report.uxHealthScore >= 70
                        ? 'text-emerald-400'
                        : report.uxHealthScore >= 40
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }`}
                  >
                    {report.uxHealthScore}
                  </div>
                  <p className="text-slate-400 mt-2 text-sm">out of 100</p>
                  <div className="w-full max-w-xs h-2 bg-slate-800 rounded-full mt-4 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${report.uxHealthScore}%`,
                        backgroundColor:
                          report.uxHealthScore >= 70
                            ? '#34d399'
                            : report.uxHealthScore >= 40
                            ? '#fbbf24'
                            : '#f87171',
                      }}
                    />
                  </div>
                </>
              ) : (
                <p className="text-slate-500 text-sm text-center">
                  Generate a report to see your UX health score.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FrictionAlerts report={report} loading={loadingReport} />
          <AISuggestions
            suggestions={suggestions}
            loading={loadingSuggestions}
            onLoad={fetchSuggestions}
          />
        </div>

        <div className="mt-6">
          <Heatmap report={report} loading={loadingReport} />
        </div>
      </main>
    </div>
  );
}
