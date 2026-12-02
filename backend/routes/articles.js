const express = require('express');
const mongoose = require('mongoose');
const { ensureAuthenticated } = require('../middleware/auth');
const Article = require('../models/Article');
const { generateEnrichedContentWithFallback } = require('../services/ai');
const router = express.Router();

const inFlightGenerations = new Map();

function isRealSummaryText(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return (
    !lower.includes('unavailable due to quota limits') &&
    !lower.includes('exhausted their quotas') &&
    lower !== 'deep dive unavailable.'
  );
}

function hasCachedSummaries(article) {
  if (!article) return false;
  const has15s =
    (Array.isArray(article.bulletPoints) && article.bulletPoints.length > 0 && isRealSummaryText(article.bulletPoints[0])) ||
    isRealSummaryText(article.summary15s) ||
    isRealSummaryText(article.summaries?.fifteenSecond);
  const has100w =
    isRealSummaryText(article.wordSummary) ||
    isRealSummaryText(article.summary100w) ||
    isRealSummaryText(article.summaries?.oneHundredWord);
  const hasDeep =
    isRealSummaryText(article.deepDive) ||
    isRealSummaryText(article.summaryDeepDive) ||
    isRealSummaryText(article.summaries?.deepDive);
  return has15s && has100w && hasDeep;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function getIstDateString(offsetDays = 0) {
  const target = new Date(Date.now() + IST_OFFSET_MS + offsetDays * 86400000);
  return target.toISOString().slice(0, 10);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildExamFilter(rawExam) {
  if (!rawExam) return null;
  const normalized = rawExam.trim().toLowerCase().replace(/[\s_-]+/g, ' ');
  if (!normalized || normalized === 'all') return null;

  if (normalized === 'upsc') {
    return { $or: [{ categories: 'upsc' }, { exams: { $in: ['UPSC', 'upsc'] } }] };
  }
  if (normalized === 'banking') {
    return { $or: [{ categories: 'banking' }, { exams: { $in: ['Banking', 'BANKING', 'banking'] } }] };
  }
  if (normalized === 'ssc' || normalized === 'ssc cgl') {
    return { $or: [{ categories: 'ssc_cgl' }, { exams: { $in: ['SSC CGL', 'SSC', 'ssc_cgl', 'ssc'] } }] };
  }
  return null;
}

function buildDateFilter(rawDate) {
  if (!rawDate) return null;
  const val = rawDate.trim().toLowerCase();
  if (!val || val === 'all') return null;

  if (val === 'today') {
    const today = getIstDateString(0);
    return { $or: [{ dateString: today }, { publishedDate: today }] };
  }
  if (val === 'yesterday') {
    const yesterday = getIstDateString(-1);
    return { $or: [{ dateString: yesterday }, { publishedDate: yesterday }] };
  }
  if (val === 'week') {
    const sevenDaysAgo = getIstDateString(-7);
    return { $or: [{ dateString: { $gte: sevenDaysAgo } }, { publishedDate: { $gte: sevenDaysAgo } }] };
  }
  if (val === 'archive') {
    const sevenDaysAgo = getIstDateString(-7);
    return { $or: [{ dateString: { $lt: sevenDaysAgo } }, { publishedDate: { $lt: sevenDaysAgo } }] };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return { $or: [{ dateString: val }, { publishedDate: val }] };
  }
  return null;
}

// @route   GET /api/articles
// @desc    Get all articles with strict AND filters (exam, date, search, source, topic)
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const { date, category, exam, search, source, topic, page, limit } = req.query;

    const andConditions = [];

    const dateFilter = buildDateFilter(date);
    if (dateFilter) andConditions.push(dateFilter);

    const examFilter = buildExamFilter(exam || category);
    if (examFilter) andConditions.push(examFilter);

    if (source && source.trim()) {
      const sourceRegex = new RegExp(escapeRegex(source.trim()), 'i');
      andConditions.push({ source: sourceRegex });
    }

    if (topic && topic.trim()) {
      const topicRegex = new RegExp(escapeRegex(topic.trim()), 'i');
      andConditions.push({
        $or: [
          { tags: topicRegex },
          { examSyllabusTags: topicRegex },
          { title: topicRegex }
        ]
      });
    }

    if (search && search.trim()) {
      const tokens = search.trim().split(/\s+/).filter(Boolean);
      for (const token of tokens) {
        const regex = new RegExp(escapeRegex(token), 'i');
        andConditions.push({
          $or: [
            { title: regex },
            { summary15s: regex },
            { summary100w: regex },
            { summaryDeepDive: regex },
            { wordSummary: regex },
            { deepDive: regex },
            { bulletPoints: regex },
            { 'summaries.fifteenSecond': regex },
            { 'summaries.oneHundredWord': regex },
            { 'summaries.deepDive': regex },
            { content: regex },
            { tags: regex },
            { examSyllabusTags: regex }
          ]
        });
      }
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    const total = await Article.countDocuments(query);
    let articlesQuery = Article.find(query)
      .sort({ createdAt: -1 })
      .select('-content -quiz -summaryDeepDive');

    const hasPagination = limit !== undefined && limit !== '';
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = hasPagination ? Math.min(100, Math.max(1, parseInt(limit, 10) || 10)) : 0;

    if (hasPagination) {
      articlesQuery = articlesQuery.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const articles = await articlesQuery;

    return res.json({
      success: true,
      articles,
      pagination: {
        total,
        page: hasPagination ? pageNum : 1,
        limit: hasPagination ? limitNum : articles.length,
        pages: hasPagination ? Math.max(1, Math.ceil(total / limitNum)) : 1
      }
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// @route   POST /api/articles/:id/generate-summary
// @desc    Lazily generate and persist all 3 summary tiers with DB cache & in-flight deduplication
router.post('/:id/generate-summary', ensureAuthenticated, async (req, res) => {
  const { id } = req.params;

  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid Article ID' });
  }

  try {
    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    if (hasCachedSummaries(article)) {
      return res.json({ success: true, fromCache: true, article });
    }

    const lockKey = String(id);
    let generationPromise = inFlightGenerations.get(lockKey);

    if (!generationPromise) {
      generationPromise = (async () => {
        const enriched = await generateEnrichedContentWithFallback(article.title, article.content);
        if (enriched.aiEnriched === false) {
          return { generated: false, article };
        }

        const bulletPoints = Array.isArray(enriched.bulletPoints)
          ? enriched.bulletPoints.map((item) => String(item || '').trim()).filter(Boolean)
          : [];
        const summary15s = bulletPoints.join('\n') || String(enriched.summary15s || '').trim();
        const summary100w = String(enriched.wordSummary || enriched.summary100w || '').trim();
        const summaryDeepDive = String(enriched.deepDive || enriched.summaryDeepDive || '').trim();

        if (!isRealSummaryText(summary15s) || !isRealSummaryText(summary100w) || !isRealSummaryText(summaryDeepDive)) {
          return { generated: false, article };
        }

        const updateFields = {
          bulletPoints,
          wordSummary: summary100w,
          deepDive: summaryDeepDive,
          summary15s,
          summary100w,
          summaryDeepDive,
          'summaries.fifteenSecond': summary15s,
          'summaries.oneHundredWord': summary100w,
          'summaries.deepDive': summaryDeepDive
        };

        if (Array.isArray(enriched.quiz) && enriched.quiz.length > 0 && (!article.quiz || article.quiz.length === 0)) {
          const validQuiz = enriched.quiz
            .map((q) => ({
              question: q.question,
              options: q.options,
              correctAnswer: String(q.correctAnswer || ''),
              explanation: q.explanation
            }))
            .filter((q) => q.question && Array.isArray(q.options) && q.options.length >= 2 && q.correctAnswer && q.explanation);
          if (validQuiz.length > 0) {
            updateFields.quiz = validQuiz;
            updateFields.mcqs = validQuiz;
          }
        }

        const updatedArticle = await Article.findByIdAndUpdate(
          id,
          { $set: updateFields },
          { new: true }
        );

        return { generated: true, article: updatedArticle };
      })().finally(() => {
        inFlightGenerations.delete(lockKey);
      });

      inFlightGenerations.set(lockKey, generationPromise);
    }

    const result = await generationPromise;
    if (!result.generated) {
      return res.json({
        success: false,
        aiUnavailable: true,
        fromCache: false,
        article: result.article,
        error: 'AI summary generation is temporarily unavailable due to provider capacity limits.'
      });
    }

    return res.json({
      success: true,
      fromCache: false,
      article: result.article
    });
  } catch (error) {
    console.error('Error generating article summaries:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// @route   GET /api/articles/:id
// @desc    Get single article by id
router.get('/:id', ensureAuthenticated, async (req, res) => {
  const { id } = req.params;

  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid Article ID' });
  }

  try {
    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    return res.json({ article });
  } catch (error) {
    console.error('Error fetching article details:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
