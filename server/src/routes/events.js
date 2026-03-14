import express from 'express';
import Event from '../models/Event.js';
import Website from '../models/Website.js';

const router = express.Router();

// Ingest events from tracker (batch)
router.post('/ingest', async (req, res) => {
  try {
    const { websiteId, sessionId, events } = req.body;

    if (!websiteId || !sessionId || !Array.isArray(events)) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

  // Allow demo site but validate real websites
  if (websiteId !== "craftdesk-store") {
  const website = await Website.findOne({ apiKey: websiteId });

  if (!website) {
    return res.status(403).json({ error: "Invalid websiteId" });
  }
}

    const docs = events.map(e => ({
      websiteId,
      sessionId,
      eventType: e.type,
      x: e.x,
      y: e.y,
      scrollDepth: e.scrollDepth,
      pageUrl: e.pageUrl,
      elementTag: e.elementTag,
      elementId: e.elementId,
      elementClass: e.elementClass,
      elementText: e.elementText,
      isInteractive: e.isInteractive,
      timestamp: new Date()
    }));

    await Event.insertMany(docs);

    res.json({ ok: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to ingest events' });
  }
});

// List events for a website (for dashboard)
router.get('/', async (req, res) => {
  try {
    const { websiteId, limit = 500, eventType } = req.query;
    if (!websiteId) return res.status(400).json({ error: 'websiteId required' });
    const query = { websiteId };
    if (eventType) query.eventType = eventType;
    const events = await Event.find(query)
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .lean();
    res.json(events);
  } catch (err) {
    console.error('Events list error:', err);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Stats for dashboard
router.get('/stats', async (req, res) => {
  try {
    const { websiteId, since } = req.query;
    if (!websiteId) return res.status(400).json({ error: 'websiteId required' });
    const filter = { websiteId };
    if (since) filter.timestamp = { $gte: new Date(since) };
    const [total, clicks, scrolls] = await Promise.all([
      Event.countDocuments(filter),
      Event.countDocuments({ ...filter, eventType: 'click' }),
      Event.countDocuments({ ...filter, eventType: 'scroll' }),
    ]);
    const sessions = await Event.distinct('sessionId', filter);
    res.json({
      totalInteractions: total,
      totalClicks: clicks,
      totalScrolls: scrolls,
      uniqueSessions: sessions.length,
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
