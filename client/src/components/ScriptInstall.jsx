import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, useOutletContext, Link } from 'react-router-dom';

const API = '/api';

function getApiBase() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') return window.location.origin;
  return 'https://your-api.com';
}

export default function ScriptInstall() {
  const { websiteId: paramWebsiteId } = useParams();
  const outletContext = useOutletContext?.();
  const selectedId = outletContext?.selectedId;
  const websiteId = paramWebsiteId || selectedId;
  const navigate = useNavigate();
  const location = useLocation();
  const [website, setWebsite] = useState(location.state?.website ?? null);
  const [loading, setLoading] = useState(!website && !!websiteId);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (websiteId && !website) {
      setLoading(true);
      fetch(`${API}/websites/by-id/${websiteId}`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => setWebsite(data))
        .catch(() => setWebsite(null))
        .finally(() => setLoading(false));
    } else if (!websiteId) {
      setLoading(false);
    }
  }, [websiteId, website]);

  const apiBase = getApiBase();
  const snippet = `<!-- Friction UX Analytics -->
<script>
  window.UX_FRICTION_API = '${apiBase}';
  window.UX_FRICTION_WEBSITE_ID = '${website?.apiKey || websiteId || ''}';
</script>
<script src="${apiBase}/tracker/tracker.js" async></script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-slate-400">Loading…</div>
      </div>
    );
  }

  if (!website && !websiteId) {
    navigate('/app');
    return null;
  }

  if (!website) {
    return (
      <div className="p-6 text-slate-400">
        Website not found. <Link to="/app" className="text-violet-400 hover:underline">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="font-display font-semibold text-lg text-white">Install tracking script</h1>
        <p className="text-slate-400 text-sm mt-0.5">
          Add this code to the <code className="bg-slate-800 px-1 rounded">&lt;head&gt;</code> of your website: <strong className="text-slate-300">{website.domain}</strong>
        </p>
      </div>

      <div className="relative rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
        <pre className="p-4 sm:p-6 text-sm text-slate-300 overflow-x-auto font-mono whitespace-pre">
          {snippet}
        </pre>
        <button
          onClick={copyToClipboard}
          className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div className="mt-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
        <h3 className="text-sm font-medium text-slate-300 mb-2">Steps</h3>
        <ol className="text-sm text-slate-400 space-y-1 list-decimal list-inside">
          <li>Copy the code above.</li>
          <li>Paste it into your site’s HTML before the closing <code className="bg-slate-800 px-1 rounded">&lt;/head&gt;</code>.</li>
          <li>Deploy your site. Events will appear in the dashboard within a few minutes.</li>
        </ol>
      </div>

      <div className="mt-6 flex gap-3">
        <Link
          to={`/app?website=${website.apiKey}`}
          className="px-4 py-2 rounded-lg bg-violet-500 text-white text-sm font-medium hover:bg-violet-600 transition"
        >
          Open dashboard
        </Link>
        <Link
          to="/app"
          className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 text-sm font-medium hover:bg-slate-800 transition"
        >
          All projects
        </Link>
      </div>
    </div>
  );
}
