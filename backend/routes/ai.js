const express = require('express');
const mongoose = require('mongoose');
const { ensureAuthenticated } = require('../middleware/auth');
const Article = require('../models/Article');
const { generateTextWithFallback } = require('../services/ai');
const router = express.Router();

const ACTION_PROMPTS = {
  explain_simply: 'Explain the following news article in extremely simple terms, as if explaining to a 10-year-old. Use analogies where appropriate. Keep it under 150 words.',
  explain_teacher: 'Act as an expert UPSC/Banking exam tutor. Explain the core concept of the following news article. Highlight why this is important from an examination perspective and what specific terminology the student should memorize. Keep it structured and under 250 words.',
  generate_mcqs: 'Generate 3 difficult Multiple Choice Questions (with 4 options each) based on the following article, formatted clearly with the correct answer and a brief explanation for each. Format as plain text with clear headings.',
  create_flashcards: 'Extract 5 key terms, acronyms, or facts from the following article. Format them as Flashcards:\nTerm: [Term]\nDefinition: [Definition].',
  create_revision_notes: 'Create highly condensed, bulleted revision notes for the following article. Focus only on numbers, dates, constitutional articles, or primary names mentioned. Keep it strictly under 100 words.',
  translate: 'Translate the core summary of the following article into Hindi and Telugu. Provide the Hindi translation first, followed by the Telugu translation. Keep each translation under 100 words.',
  memory_tricks: 'Create a mnemonic, memory trick, or a funny association to help remember the main subject or key numbers/names in the following article. Keep it short and memorable.'
};

// @route   POST /api/ai/explain
// @desc    Generate AI explanations for an article
router.post('/explain', ensureAuthenticated, async (req, res) => {
  try {
    const { articleId, action } = req.body;

    if (!articleId || !action) {
      return res.status(400).json({ success: false, error: 'Missing articleId or action parameter' });
    }

    if (!mongoose.isValidObjectId(articleId)) {
      return res.status(400).json({ success: false, error: 'Invalid article ID' });
    }

    const systemPrompt = ACTION_PROMPTS[action];
    if (!systemPrompt) {
      return res.status(400).json({ success: false, error: 'Invalid action specified' });
    }

    const article = await Article.findById(articleId);
    if (!article) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    const contentContext = `Title: ${article.title}\nSource: ${article.source}\nContent:\n${article.content}`;
    const aiResult = await generateTextWithFallback(systemPrompt, contentContext);

    if (!aiResult.success || !aiResult.text) {
      return res.status(503).json({
        success: false,
        aiUnavailable: true,
        error: 'All AI providers are temporarily unavailable or rate-limited. Please try again in a moment.'
      });
    }

    return res.json({ success: true, explanation: aiResult.text });
  } catch (error) {
    console.error('Error generating AI explanation:', error);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

module.exports = router;
