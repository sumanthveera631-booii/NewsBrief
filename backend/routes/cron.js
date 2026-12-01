const express = require('express');
const { runDailyScrapePipeline } = require('../services/scraper');
const router = express.Router();

const cronSecret = process.env.CRON_SECRET || 'default-cron-secret-key';

async function handleCronTrigger(req, res) {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerToken = typeof req.headers['x-cron-secret'] === 'string'
    ? req.headers['x-cron-secret'].trim()
    : '';
  const queryToken = String(req.query.secret || req.query.key || req.query.token || '').trim();
  const token = headerToken || bearerToken || queryToken;

  const isAdminSession = req.isAuthenticated && req.isAuthenticated() && req.user?.email === process.env.ADMIN_EMAIL;
  const isValidToken = Boolean(token && token === cronSecret);

  if (!isAdminSession && !isValidToken) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  try {
    const pipelineResult = await runDailyScrapePipeline();
    if (!pipelineResult.success) {
      return res.status(500).json({ success: false, error: pipelineResult.error });
    }
    return res.json({ success: true, ...pipelineResult });
  } catch (error) {
    console.error('Manual cron trigger failed:', error);
    return res.status(500).json({ success: false, error: 'Pipeline execution failed' });
  }
}

// @route   POST /api/cron/run (and GET/POST /api/cron/daily)
// @desc    Trigger the RSS scraping & AI pipeline via CRON_SECRET or admin session
router.all(['/run', '/daily'], handleCronTrigger);

module.exports = router;
