const express = require('express');
const mongoose = require('mongoose');
const { ensureAuthenticated } = require('../middleware/auth');
const Article = require('../models/Article');
const router = express.Router();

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
