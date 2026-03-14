import express from 'express';
import crypto from 'crypto';
import Website from '../models/Website.js';

const router = express.Router();

// Create a website (for demo we use a default)
router.post('/', async (req, res) => {
  try {
    const { name, domain } = req.body;
    const apiKey = crypto.randomBytes(16).toString('hex');
    const website = await Website.create({ name: name || 'Demo Site', domain: domain || 'localhost', apiKey });
    const doc = website.toObject ? website.toObject() : website;
    res.status(201).json({ ...doc, websiteId: doc.apiKey });
  } catch (err) {
    console.error('Create website error:', err);
    res.status(500).json({ error: 'Failed to create website' });
  }
});

// List all websites (for dashboard selector)
router.get('/', async (req, res) => {
  try {
    const websites = await Website.find().sort({ createdAt: -1 }).lean();
    res.json(websites.map((w) => ({ ...w, websiteId: w.apiKey })));
  } catch (err) {
    console.error('List websites error:', err);
    res.status(500).json({ error: 'Failed to list websites' });
  }
});

// Get single website by apiKey (websiteId) — must be after /default
router.get('/by-id/:websiteId', async (req, res) => {
  try {
    const website = await Website.findOne({ apiKey: req.params.websiteId }).lean();
    if (!website) return res.status(404).json({ error: 'Website not found' });
    res.json({ ...website, websiteId: website.apiKey });
  } catch (err) {
    console.error('Get website error:', err);
    res.status(500).json({ error: 'Failed to get website' });
  }
});

// Get or create default website for demo (apiKey 'demo' so tracker script matches)
router.get('/default', async (req, res) => {
  try {
    let website = await Website.findOne({ apiKey: 'demo' });
    if (!website) {
      website = await Website.create({
        name: 'Demo Site',
        domain: 'localhost',
        apiKey: 'demo',
      });
    }
    const w = website.toObject ? website.toObject() : website;
    res.json({ ...w, websiteId: w.apiKey });
  } catch (err) {
    console.error('Default website error:', err);
    res.status(500).json({ error: 'Failed to get website' });
  }
});

export default router;
