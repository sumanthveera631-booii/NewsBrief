const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Article = require('../models/Article');
const { calculatePyqScores } = require('../config/pyqPatterns');

const BATCH_SIZE = 100;

function resolvePrimaryExam(article) {
  const firstExam = Array.isArray(article.exams) && article.exams[0];
  if (firstExam) {
    const lower = String(firstExam).trim().toLowerCase();
    if (lower === 'banking') return 'Banking';
    if (lower === 'ssc' || lower === 'ssc cgl' || lower === 'ssc_cgl') return 'SSC CGL';
    if (lower === 'upsc') return 'UPSC';
  }

  const firstCat = Array.isArray(article.categories) && article.categories[0];
  if (firstCat === 'banking') return 'Banking';
  if (firstCat === 'ssc_cgl') return 'SSC CGL';
  return 'UPSC';
}

async function runBackfill() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured in backend/.env');
  }

  await mongoose.connect(mongoUri);

  let updatedCount = 0;
  let bulkOps = [];

  const cursor = Article.find({}, { title: 1, content: 1, exams: 1, categories: 1 }).lean().cursor();

  for await (const doc of cursor) {
    const examMetrics = calculatePyqScores(doc.title || '', doc.content || '');
    const primaryExam = resolvePrimaryExam(doc);
    const primary = examMetrics[primaryExam] || examMetrics.UPSC;

    bulkOps.push({
      updateOne: {
        filter: { _id: doc._id },
        update: {
          $set: {
            examMetrics,
            imp: primary.imp,
            prob: primary.prob,
            importanceScore: primary.imp,
            examProbabilityScore: primary.prob
          }
        }
      }
    });

    if (bulkOps.length >= BATCH_SIZE) {
      await Article.bulkWrite(bulkOps);
      updatedCount += bulkOps.length;
      bulkOps = [];
    }
  }

  if (bulkOps.length > 0) {
    await Article.bulkWrite(bulkOps);
    updatedCount += bulkOps.length;
  }

  console.log(`PYQ score backfill complete. Updated ${updatedCount} articles.`);
  await mongoose.disconnect();
  process.exit(0);
}

runBackfill().catch(async (err) => {
  console.error('PYQ backfill failed:', err);
  try {
    await mongoose.disconnect();
  } catch {
    // Ignore disconnect errors during failure shutdown
  }
  process.exit(1);
});
