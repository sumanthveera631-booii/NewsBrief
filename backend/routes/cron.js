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

  if (!token || token !== cronSecret) {
    return res.status(401).set('Content-Type', 'application/json').end('{"ok":false}');
  }

  if (isCronRunning) {
    return res.status(200).set('Content-Type', 'application/json').end('{"ok":true,"status":"running"}');
  }

  isCronRunning = true;
  res.status(202).set('Content-Type', 'application/json').end('{"ok":true,"status":"started"}');

  setImmediate(async () => {
    try {
      await runDailyScrapePipeline();
    } catch (err) {
      console.error('[Cron Error]', err);
    } finally {
      isCronRunning = false;
    }
  });
}

// @route   GET/POST /api/cron/run
// @desc    Trigger the RSS scraping & PYQ pipeline via CRON_SECRET with a hard-capped JSON response
router.all('/run', handleCronTrigger);

module.exports = router;
