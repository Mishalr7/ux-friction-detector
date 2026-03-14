import express from 'express';
import Groq from 'groq-sdk';
import { getLatestReport } from '../services/frictionEngine.js';

const router = express.Router();
router.get('/:websiteId', async (req, res) => {
  try {
    const report = await getLatestReport(req.params.websiteId);
    if (!report) {
      return res.json({
        suggestions: [
          "Generate a friction report first to receive AI suggestions."
        ]
      });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'yourkey') {
      return res.json({
        suggestions: [
          'Add GROQ_API_KEY to server/.env to enable AI suggestions.',
          'Users repeatedly clicked on non-interactive elements. Consider adding buttons or links where users expect interaction.',
          'Rage clicks suggest elements look clickable but do nothing. Add proper handlers or visual feedback.',
        ],
      });
    }

    const groq = new Groq({ apiKey });

    const prompt = `You are a UX expert. Based on the following friction report, suggest 3-5 specific, actionable improvements. Be concise and practical.

Report summary:
- Total interactions: ${report.totalInteractions}
- UX Health Score: ${report.uxHealthScore}/100
- Rage clicks (same spot clicked 5+ times): ${report.rageClicks?.length || 0} zones. Examples: ${JSON.stringify((report.rageClicks || []).slice(0, 3))}
- Dead clicks (clicks on non-interactive elements): ${report.deadClicks?.length || 0}. Examples: ${JSON.stringify((report.deadClicks || []).slice(0, 3))}
- Scroll abandonment (low scroll depth): ${(report.scrollAbandonment || []).length} pages. Examples: ${JSON.stringify((report.scrollAbandonment || []).slice(0, 2))}
- Alerts: ${JSON.stringify((report.alerts || []).slice(0, 5))}

Respond with a JSON array of strings, each string one suggestion. Example: ["Suggestion 1", "Suggestion 2"]. No other text.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
    });

    const content = completion.choices[0]?.message?.content?.trim() || '[]';
    let suggestions = [];
    try {
      const parsed = JSON.parse(content);
      suggestions = Array.isArray(parsed) ? parsed : [content];
    } catch {
      suggestions = content.split('\n').filter(Boolean).map((s) => s.replace(/^[-*]\s*/, ''));
    }

    res.json({ suggestions });
  } catch (err) {
    console.error('Suggestions error:', err);
    res.status(500).json({ error: 'Failed to generate suggestions', suggestions: [] });
  }
});

export default router;
