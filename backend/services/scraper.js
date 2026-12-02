const RSSParser = require('rss-parser');
const cheerio = require('cheerio');
const axios = require('axios');
const { Resend } = require('resend');
const { classifyExamCategories, categoriesToExamLabels } = require('./ai');
const { calculatePyqScores } = require('../config/pyqPatterns');
const Article = require('../models/Article');

const parser = new RSSParser();
const resend = new Resend(process.env.RESEND_API_KEY);

const FEEDS = [
  { name: 'PIB National', url: 'https://pib.gov.in/RssMain.aspx', exams: ['UPSC', 'SSC'] },
  { name: 'The Hindu National', url: 'https://www.thehindu.com/news/national/feeder/default.rss', exams: ['UPSC'] },
  { name: 'The Hindu Economy', url: 'https://www.thehindu.com/business/economy/feeder/default.rss', exams: ['UPSC', 'BANKING'] },
  { name: 'Indian Express India', url: 'https://indianexpress.com/section/india/feed/', exams: ['UPSC', 'BANKING', 'SSC'] },
  { name: 'Indian Express Economy', url: 'https://indianexpress.com/section/economy/feed/', exams: ['UPSC', 'BANKING'] },
  { name: 'Economic Times Economy', url: 'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms', exams: ['BANKING', 'UPSC'] },
  { name: 'Hindustan Times India', url: 'https://www.hindustantimes.com/rss/india-news/rssfeed.xml', exams: ['UPSC', 'BANKING', 'SSC'] },
  { name: 'NDTV India', url: 'https://feeds.feedburner.com/ndtvnews-india', exams: ['UPSC', 'BANKING', 'SSC'] },
  { name: 'News18 India', url: 'https://www.news18.com/rss/india.xml', exams: ['UPSC', 'SSC'] }
];

const FALLBACK_FEEDS = [
  { name: 'The Hindu International', url: 'https://www.thehindu.com/news/international/feeder/default.rss', exams: ['UPSC'] },
  { name: 'Economic Times Markets', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021503.cms', exams: ['BANKING', 'UPSC'] },
  { name: 'Indian Express Politics', url: 'https://indianexpress.com/section/india/politics/feed/', exams: ['UPSC', 'SSC'] },
  { name: 'Hindustan Times Business', url: 'https://www.hindustantimes.com/rss/business/rssfeed.xml', exams: ['BANKING', 'UPSC'] },
  { name: 'LiveMint Policy', url: 'https://www.livemint.com/rss/politics', exams: ['UPSC', 'SSC'] },
  { name: 'News18 Business', url: 'https://www.news18.com/rss/business.xml', exams: ['BANKING', 'UPSC'] }
];

function getIstDate(date) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;
  // Convert UTC time to IST date string (YYYY-MM-DD)
  const utcMillis = parsed.getTime();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(utcMillis + istOffset);
  return istDate.toISOString().slice(0, 10);
}

async function extractArticleBody(url) {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    });
    const $ = cheerio.load(response.data);

    const imageUrl = $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      $('article img').first().attr('src') ||
      $('img').first().attr('src') || '';

    const contentSelectors = [
      'article p',
      '.article-body p',
      '.story-details p',
      '.paywall p',
      '.js-article-text p',
      '.story p',
      '#content p',
      '.content p'
    ];

    let content = '';
    for (const selector of contentSelectors) {
      if (content.length > 250) break;
      const paragraphs = $(selector)
        .map((i, el) => $(el).text().trim())
        .get()
        .filter((text) => text.length > 50);
      if (paragraphs.length > 0) {
        content += paragraphs.join('\n\n');
      }
    }

    if (!content) {
      content = $('p')
        .map((i, el) => $(el).text().trim())
        .get()
        .filter((text) => text.length > 50)
        .join('\n\n');
    }

    return { content: content.substring(0, 5000), imageUrl: imageUrl || '' };
  } catch (err) {
    console.error(`Media fallback tracking for URL: ${url}`, err.message);
    return { content: '', imageUrl: '' };
  }
}

async function fetchRssFeed(url) {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      responseType: 'text',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'application/rss+xml, application/xml, text/xml, */*;q=0.1',
        'Accept-Language': 'en-US,en;q=0.9',
        Referer: url.includes('business-standard') ? 'https://www.business-standard.com/' : 'https://www.google.com/'
      }
    });

    let xml = response.data;
    xml = xml.replace(/&(?!amp;|lt;|gt;|apos;|quot;|#\d+;|#x[0-9A-Fa-f]+;)/g, '&amp;');
    return await parser.parseString(xml);
  } catch (err) {
    console.error(`RSS fetch failure for ${url}:`, err.message);
    try {
      return await parser.parseURL(url);
    } catch (fallbackErr) {
      console.error(`RSS fallback parse failure for ${url}:`, fallbackErr.message);
      return null;
    }
  }
}

async function collectFeedArticles(feed, todayStr) {
  const collected = [];
  try {
    const feedData = await fetchRssFeed(feed.url);
    if (!feedData || !feedData.items) return collected;

    for (const item of feedData.items) {
      const itemPub = item.isoDate || item.pubDate || item.date;
      const itemDate = itemPub ? getIstDate(itemPub) : null;
      if (!itemPub || !itemDate || itemDate !== todayStr) continue;

      const { content: rawText, imageUrl } = await extractArticleBody(item.link);
      if (!rawText || rawText.length < 250) {
        continue;
      }

      collected.push({
        title: item.title,
        source: feed.name,
        sourceUrl: item.link,
        content: rawText,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=800',
        exams: feed.exams,
        publishedDate: itemDate
      });
    }
  } catch (err) {
    console.error(`Feed failure on ${feed.name}:`, err.message);
  }
  return collected;
}

function deduplicateByUrl(articles) {
  return Array.from(new Map(articles.map((article) => [article.sourceUrl, article])).values());
}

async function runDailyScrapePipeline() {
  console.log('[PIPELINE STARTED] Running daily scraping pipeline...');
  const istToday = getIstDate(new Date());
  let aggregatedArticles = [];

  // Always exhaust ALL feeds — never skip or break early
  for (const feed of FEEDS) {
    aggregatedArticles.push(...await collectFeedArticles(feed, istToday));
  }

  for (const feed of FALLBACK_FEEDS) {
    aggregatedArticles.push(...await collectFeedArticles(feed, istToday));
  }

  // Deduplicate by URL but do NOT cap the count — process everything found
  const uniqueArticles = deduplicateByUrl(aggregatedArticles);
  let totalProcessed = 0;
  let totalDeduplicated = 0;

  function buildArticleRecord(articleMeta) {
    const categories = classifyExamCategories(articleMeta.title, articleMeta.content);
    const exams = categoriesToExamLabels(categories);
    const examMetrics = calculatePyqScores(articleMeta.title, articleMeta.content);
    const primaryExam = exams[0] || 'UPSC';
    const primaryMetrics = examMetrics[primaryExam] || examMetrics.UPSC;

    return {
      title: articleMeta.title,
      source: articleMeta.source,
      sourceUrl: articleMeta.sourceUrl,
      link: articleMeta.sourceUrl,
      date: new Date(),
      publishedDate: articleMeta.publishedDate,
      imageUrl: articleMeta.imageUrl,
      content: articleMeta.content,
      imp: primaryMetrics.imp,
      prob: primaryMetrics.prob,
      importanceScore: primaryMetrics.imp,
      examProbabilityScore: primaryMetrics.prob,
      examMetrics,
      examSyllabusTags: [],
      categories,
      bulletPoints: [],
      wordSummary: '',
      deepDive: '',
      summaries: {
        fifteenSecond: '',
        oneHundredWord: '',
        deepDive: ''
      },
      summary15s: '',
      summary100w: '',
      summaryDeepDive: '',
      insights: [],
      tags: [],
      revisionNotes: '',
      quiz: [],
      mcqs: [],
      exams
    };
  }

  for (const articleMeta of uniqueArticles) {
    // Strict per-article dedup by unique link (primary) or sourceUrl (fallback)
    const articleLink = articleMeta.sourceUrl;
    const uniqueExists = await Article.findOne({ link: articleLink });
    if (uniqueExists) {
      totalDeduplicated++;
      continue;
    }

    const articleRecord = buildArticleRecord(articleMeta);

    try {
      await Article.create(articleRecord);
      totalProcessed++;
    } catch (saveError) {
      console.error(`Article save failed for ${articleMeta.title}:`, saveError.message);
    }
  }

  console.log(`[PIPELINE SUCCESS] Processed: ${totalProcessed}, Deduplicated: ${totalDeduplicated}`);

  if (process.env.ADMIN_EMAIL) {
    try {
      await resend.emails.send({
        from: 'NewsBrief <onboarding@resend.dev>',
        to: process.env.ADMIN_EMAIL,
        subject: `NewsBrief Pipeline Complete: ${totalProcessed} articles`,
        html: `<p>The daily pipeline ran successfully.</p><p>Articles Processed: ${totalProcessed}</p><p>Duplicates skipped: ${totalDeduplicated}</p>`
      });
    } catch (sendError) {
      console.error('Email digest send failed:', sendError.message);
    }
  }

  return { success: true, articlesProcessed: totalProcessed, deduplicated: totalDeduplicated, totalFetched: uniqueArticles.length };
}

module.exports = { runDailyScrapePipeline };
