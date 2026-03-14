import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API = '/api';

export default function Landing() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [projectName, setProjectName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const handleTryDemo = async () => {
    try {
      setCreating(true);
      const res = await fetch(`${API}/websites/default`);
      const website = await res.json();
      navigate(`/app?website=${website.apiKey}`);
    } catch (err) {
      setError('Could not load demo overview');
      setCreating(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError('');
    const domain = url.trim() || 'my-website.com';
    const name = projectName.trim() || domain.replace(/^https?:\/\//, '').split('/')[0] || 'My Website';
    setCreating(true);
    try {
      const res = await fetch(`${API}/websites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, domain }),
      });
      if (!res.ok) throw new Error('Failed to create project');
      const website = await res.json();
      navigate(`/app/script/${website.apiKey}`, { state: { website: { ...website, websiteId: website.apiKey } } });
    } catch (err) {
      setError(err.message || 'Could not create project. Is the server running?');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-500 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="font-display font-semibold text-lg">Friction</span>
          </div>
          <Link
            to="/app"
            className="text-sm text-slate-400 hover:text-white transition"
          >
            Open dashboard →
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white mb-4">
            Understand where users get stuck
          </h1>
          <p className="text-slate-400 text-lg">
            Track rage clicks, dead clicks, and scroll behavior. Get UX health scores and AI-powered suggestions—like Hotjar or PostHog, focused on friction.
          </p>
        </div>

        <div className="w-full max-w-md">
          <form onSubmit={handleCreateProject} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h2 className="font-display font-semibold text-white mb-4">Create a new project</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Website URL or domain</label>
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Project name (optional)</label>
                <input
                  type="text"
                  placeholder="My Website"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
            </div>
            {error && (
              <p className="mt-3 text-sm text-red-400">{error}</p>
            )}
            <button
              type="submit"
              disabled={creating}
              className="mt-6 w-full py-3 rounded-lg bg-violet-500 text-white font-medium hover:bg-violet-600 disabled:opacity-50 transition"
            >
              {creating ? 'Creating…' : 'Create project & get tracking script'}
            </button>
          </form>
        </div>

        <div className="mt-12 bg-slate-900/50 border border-slate-800 rounded-2xl p-8 max-w-2xl w-full text-left shadow-xl">
          <h2 className="font-display font-semibold text-white text-xl mb-3">Try the Demo Site</h2>
          <p className="text-slate-400 mb-6 leading-relaxed">
            Don't have a tracking script installed yet? We've prepared a <strong>demo site</strong> with pre-configured events, so you can test how the dashboard detects rage clicks, dead clicks, and scrolling friction. 
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a 
              href="http://localhost:3001/demo/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg text-sm font-medium transition text-center"
            >
              1. Open Demo Site (Generate Events)
            </a>
            <button 
              onClick={handleTryDemo}
              disabled={creating}
              className="px-5 py-2.5 bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border border-violet-500/30 rounded-lg text-sm font-medium transition text-center"
            >
              2. View Demo Dashboard
            </button>
          </div>
        </div>

        <p className="mt-8 text-slate-500 text-sm">
          Already have a project? <Link to="/app" className="text-violet-400 hover:underline">Go to dashboard</Link> and select a website.
        </p>
      </main>
    </div>
  );
}
