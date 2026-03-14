import Event from '../models/Event.js';
import FrictionReport from '../models/FrictionReport.js';

const RAGE_CLICK_THRESHOLD = 5;
const DEAD_CLICK_TAGS = new Set(['div', 'span', 'img', 'p', 'h1', 'h2', 'h3', 'section', 'article', 'main', 'header', 'footer']);
const SCROLL_ABANDONMENT_THRESHOLD = 0.5; // consider "abandoned" if avg scroll < 50%
const COORD_TOLERANCE = 20; // pixels

function isSameZone(x1, y1, x2, y2) {
  return Math.abs(x1 - x2) <= COORD_TOLERANCE && Math.abs(y1 - y2) <= COORD_TOLERANCE;
}

export async function generateFrictionReport(websiteId, timeRangeHours = 24) {
  const end = new Date();
  const start = new Date(end.getTime() - timeRangeHours * 60 * 60 * 1000);

  const events = await Event.find({
    websiteId,
    timestamp: { $gte: start, $lte: end },
  }).lean();

  const clicks = events.filter((e) => e.eventType === 'click');
  const scrolls = events.filter((e) => e.eventType === 'scroll');

  // Rage clicks: same location clicked 5+ times (group by session + page + zone)
  const rageClickMap = new Map();
  for (const c of clicks) {
    const key = `${c.sessionId}|${c.pageUrl}|${Math.floor(c.x / COORD_TOLERANCE)}|${Math.floor(c.y / COORD_TOLERANCE)}`;
    const prev = rageClickMap.get(key) || { count: 0, x: c.x, y: c.y, pageUrl: c.pageUrl, elementTag: c.elementTag };
    prev.count++;
    rageClickMap.set(key, prev);
  }
  const rageClicks = [...rageClickMap.values()]
    .filter((z) => z.count >= RAGE_CLICK_THRESHOLD)
    .map((z) => ({ x: z.x, y: z.y, count: z.count, pageUrl: z.pageUrl, elementTag: z.elementTag }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Dead clicks: clicks on non-interactive elements
  const deadClicks = clicks
    .filter((c) => {
      const tag = (c.elementTag || '').toLowerCase();
      return DEAD_CLICK_TAGS.has(tag) || c.isInteractive === false;
    })
    .reduce((acc, c) => {
      const key = `${c.pageUrl}|${c.elementTag}|${Math.floor(c.x / COORD_TOLERANCE)}|${Math.floor(c.y / COORD_TOLERANCE)}`;
      const existing = acc.find((d) => d.key === key);
      if (existing) existing.count++;
      else acc.push({ key, x: c.x, y: c.y, pageUrl: c.pageUrl, elementTag: c.elementTag, elementText: (c.elementText || '').slice(0, 80), count: 1 });
      return acc;
    }, [])
    .filter((d) => d.count >= 2)
    .map(({ key, ...rest }) => rest)
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // Scroll abandonment: by page, avg scroll depth
  const scrollByPage = new Map();
  for (const s of scrolls) {
    const k = `${s.sessionId}|${s.pageUrl}`;
    if (!scrollByPage.has(k)) scrollByPage.set(k, []);
    scrollByPage.get(k).push(s.scrollDepth || 0);
  }
  const pageScrollAvg = new Map();
  for (const [k, depths] of scrollByPage) {
    const pageUrl = k.split('|')[1];
    const maxDepth = Math.max(...depths);
    if (!pageScrollAvg.has(pageUrl)) pageScrollAvg.set(pageUrl, []);
    pageScrollAvg.get(pageUrl).push(maxDepth);
  }
  const scrollAbandonment = [];
  for (const [pageUrl, depths] of pageScrollAvg) {
    const avg = depths.reduce((a, b) => a + b, 0) / depths.length;
    if (avg < SCROLL_ABANDONMENT_THRESHOLD * 100)
      scrollAbandonment.push({ pageUrl, avgScrollDepth: Math.round(avg), sessions: depths.length });
  }

  // High interaction zones (clicks aggregated by zone)
  const zoneMap = new Map();
  for (const c of clicks) {
    const key = `${c.pageUrl}|${Math.floor(c.x / 30)}|${Math.floor(c.y / 30)}`;
    const prev = zoneMap.get(key) || { x: Math.floor(c.x / 30) * 30, y: Math.floor(c.y / 30) * 30, pageUrl: c.pageUrl, count: 0 };
    prev.count++;
    zoneMap.set(key, prev);
  }
  const highInteractionZones = [...zoneMap.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  // Alerts
  const alerts = [];
  rageClicks.slice(0, 5).forEach((r) => {
    alerts.push({ type: 'rage_click', message: `Rage click detected (${r.count} clicks)`, severity: 'high', elementSelector: r.elementTag, count: r.count });
  });
  deadClicks.slice(0, 5).forEach((d) => {
    alerts.push({ type: 'dead_click', message: `Dead click on ${d.elementTag}`, severity: 'medium', elementSelector: d.elementTag, count: d.count });
  });
  scrollAbandonment.slice(0, 3).forEach((s) => {
    alerts.push({ type: 'scroll_abandonment', message: `Low scroll depth (${s.avgScrollDepth}%) on page`, severity: 'medium', elementSelector: s.pageUrl, count: s.sessions });
  });

  // UX Health Score 0-100 (penalize rage, dead clicks, scroll abandonment)
  const ragePenalty = Math.min(30, rageClicks.length * 6);
  const deadPenalty = Math.min(25, deadClicks.length * 3);
  const scrollPenalty = Math.min(20, scrollAbandonment.length * 5);
  const uxHealthScore = Math.max(0, Math.round(100 - ragePenalty - deadPenalty - scrollPenalty));

  const report = new FrictionReport({
    websiteId,
    timeRangeStart: start,
    timeRangeEnd: end,
    totalInteractions: events.length,
    uxHealthScore,
    rageClicks,
    deadClicks,
    scrollAbandonment,
    highInteractionZones,
    alerts,
  });
  await report.save();
  return report;
}

export async function getLatestReport(websiteId) {
  return FrictionReport.findOne({ websiteId }).sort({ generatedAt: -1 }).lean();
}
