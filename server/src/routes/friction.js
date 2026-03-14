import express from 'express';
import { generateFrictionReport, getLatestReport } from '../services/frictionEngine.js';

const router = express.Router();

router.get('/report/:websiteId', async (req, res) => {
  try {
    const { websiteId } = req.params;
    const report = await getLatestReport(websiteId);
    if (!report) return res.status(404).json({ error: 'No report found. Generate one first.' });
    res.json(report);
  } catch (err) {
    console.error('Get report error:', err);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

router.post('/report/:websiteId/generate', async (req, res) => {
  try {
    const { websiteId } = req.params;
    const hours = Number(req.query.hours) || 24;
    const report = await generateFrictionReport(websiteId, hours);
    res.json(report);
  } catch (err) {
    console.error('Generate report error:', err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

export default router;
