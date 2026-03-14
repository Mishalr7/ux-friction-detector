import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, NavLink, Link } from 'react-router-dom';

const API = '/api';

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [websites, setWebsites] = useState([]);
  const [selectedId, setSelectedId] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get('website') || '';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/websites`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load websites'))))
      .then(async (data) => {
        if (data.length === 0) {
          try {
            const defRes = await fetch(`${API}/websites/default`);
            if (defRes.ok) {
              const defData = await defRes.json();
              setWebsites([defData]);
              if (!selectedId) setSelectedId(defData.apiKey);
              return;
            }
          } catch (err) {
            console.error('Failed to load default demo website', err);
          }
        }
        setWebsites(data);
        if (data.length && !selectedId) setSelectedId(data[0].apiKey);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get('website');
    if (fromUrl && websites.some((w) => w.apiKey === fromUrl)) setSelectedId(fromUrl);
  }, [location.search, websites]);

  const selectedWebsite = websites.find((w) => w.apiKey === selectedId);

  const handleWebsiteChange = (e) => {
    const id = e.target.value;
    setSelectedId(id);
    const next = new URLSearchParams(location.search);
    next.set('website', id);
    navigate({ pathname: location.pathname, search: next.toString() });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md text-center">
          <h2 className="font-display font-semibold text-white mb-2">Connection error</h2>
          <p className="text-slate-400 text-sm mb-4">{error}</p>
          <p className="text-xs text-slate-500">Ensure the server is running and MongoDB is available.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-700" />
          <p className="text-slate-500 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="w-56 flex-shrink-0 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="font-display font-semibold text-white">Friction</span>
          </div>
        </div>
        <nav className="p-2 flex-1">
          <NavLink
            to="/app"
            end
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive ? 'bg-violet-500/20 text-violet-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Dashboard
          </NavLink>
          <NavLink
            to={selectedId ? `/app/script/${selectedId}` : '/app/script'}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive ? 'bg-violet-500/20 text-violet-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            Tracking script
          </NavLink>
        </nav>
        <div className="p-2 border-t border-slate-800">
          <label className="block text-xs font-medium text-slate-500 mb-1">Website</label>
          {websites.length === 0 ? (
            <Link
              to="/"
              className="block w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-violet-400 text-sm text-center hover:bg-slate-700 transition"
            >
              + Create project
            </Link>
          ) : (
            <select
              value={selectedId}
              onChange={handleWebsiteChange}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {websites.map((w) => (
                <option key={w.apiKey} value={w.apiKey}>
                  {w.name || w.domain}
                </option>
              ))}
            </select>
          )}
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet context={{ websites, selectedWebsite, selectedId, setSelectedId }} />
      </main>
    </div>
  );
}
