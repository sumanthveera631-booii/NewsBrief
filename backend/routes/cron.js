const express = require('express');
const { runDailyScrapePipeline } = require('../services/scraper');
const router = express.Router();

const cronSecret = process.env.CRON_SECRET || 'default-cron-secret-key';

let isCronRunning = false;

function handleCronTrigger(req, res) {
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
    return res.status(401).json({ ok: false });
  }

  if (isCronRunning) {
    return res.status(200).json({ ok: true, status: 'running' });
  }

  isCronRunning = true;
  res.status(202).json({ ok: true, status: 'started' });

  Promise.resolve()
    .then(() => runDailyScrapePipeline())
    .catch((err) => console.error('[Cron] Background pipeline error:', err))
    .finally(() => {
      isCronRunning = false;
    });
}

// @route   POST /api/cron/run (and GET/POST /api/cron/daily)
// @desc    Trigger the RSS scraping & AI pipeline via CRON_SECRET or admin session
router.all(['/run', '/daily'], handleCronTrigger);

module.exports = router;
