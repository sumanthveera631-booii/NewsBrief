const { GoogleGenerativeAI } = require('@google/generative-ai');
const { calculatePyqScores, normalizeExamMetrics } = require('../config/pyqPatterns');

const CATEGORY_TO_EXAM_LABEL = {
  upsc: 'UPSC',
  banking: 'Banking',
  ssc_cgl: 'SSC CGL'
};

const EXAM_KEYWORDS = {
  upsc: [
    'upsc', 'policy', 'governance', 'parliament', 'bill', 'act', 'constitution',
    'supreme court', 'high court', 'judiciary', 'amendment', 'federalism',
    'international', 'bilateral', 'multilateral', 'diplomacy', 'geopolitics',
    'foreign', 'treaty', 'summit', 'g20', 'brics', 'united nations',
    'environment', 'climate', 'biodiversity', 'wildlife', 'conservation',
    'defense', 'security', 'niti aayog', 'commission', 'committee', 'editorial',
    'election', 'ministry', 'infrastructure', 'social justice'
  ],
  banking: [
    'rbi', 'reserve bank', 'repo rate', 'reverse repo', 'monetary policy', 'mpc',
    'sebi', 'banking', 'bank', 'nbfc', 'inflation', 'cpi', 'wpi', 'gdp',
    'fiscal', 'budget', 'rupee', 'forex', 'fdi', 'stock', 'nifty', 'sensex',
    'bond', 'insurance', 'irdai', 'nabard', 'sidbi', 'upi', 'npci', 'fintech',
    'credit', 'loan', 'merger', 'economy', 'economic', 'finance ministry', 'gst', 'tax'
  ],
  ssc_cgl: [
    'ssc', 'award', 'prize', 'nobel', 'bharat ratna', 'padma', 'oscar',
    'sports', 'olympic', 'cricket', 'chess', 'badminton', 'football',
    'tournament', 'medal', 'championship', 'appointment', 'appointed',
    'chief minister', 'governor', 'scheme', 'yojana', 'mission', 'exercise',
    'military exercise', 'joint exercise', 'festival', 'heritage', 'unesco',
    'book', 'author', 'index', 'ranking', 'isro', 'drdo', 'launch', 'static gk'
  ]
};

/**
 * Normalize arbitrary exam/category strings to canonical category keys.
 */
function normalizeExamCategories(rawCategories = []) {
  if (!Array.isArray(rawCategories)) return [];
  const normalized = new Set();

  for (const item of rawCategories) {
    if (!item || typeof item !== 'string') continue;
    const val = item.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (val === 'upsc' || val.includes('upsc')) normalized.add('upsc');
    if (val === 'banking' || val.includes('bank') || val.includes('rbi')) normalized.add('banking');
    if (val === 'ssc' || val === 'ssc_cgl' || val.includes('ssc')) normalized.add('ssc_cgl');
  }

  return Array.from(normalized);
}

/**
 * Lightweight keyword classifier used when AI fails or omits categories.
 */
function classifyExamCategories(title = '', text = '') {
  const haystack = `${title} ${text}`.toLowerCase();
  const scores = { upsc: 0, banking: 0, ssc_cgl: 0 };

  for (const [category, keywords] of Object.entries(EXAM_KEYWORDS)) {
    for (const kw of keywords) {
      if (haystack.includes(kw)) {
        scores[category] += 1;
      }
    }
  }

  const matched = Object.entries(scores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category);

  return matched.length > 0 ? matched : ['upsc'];
}

function categoriesToExamLabels(categories = []) {
  return normalizeExamCategories(categories).map((cat) => CATEGORY_TO_EXAM_LABEL[cat]).filter(Boolean);
}

// 4. Robust Sanitization Utility
function cleanAndParseJSON(rawResponse) {
  try {
    let cleaned = rawResponse.trim();
    // Aggressive regex to strip markdown code blocks and whitespace anomalies
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
    // Strip strictly invalid control characters that break JSON.parse (like null bytes, vertical tabs, but preserving standard newlines/tabs)
    cleaned = cleaned.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g, '');
    return JSON.parse(cleaned);
  } catch (error) {
    throw new Error(`JSON Parse Error: ${error.message}. Raw Output: ${rawResponse.substring(0, 100)}...`);
  }
}

// 3. Unified System Instructions & JSON Output Schema
const SYSTEM_INSTRUCTION = `You are a senior academic content director specializing in Indian Competitive Exams (UPSC Civil Services, RBI Grade B, Banking, and SSC CGL exams).
Analyze the provided news text and generate a child-friendly explanatory brief written as if for a bright 10-year-old who wants to study smart.

EVALUATE AND ASSIGN CATEGORIES USING THESE STRICT, HYPER-SELECTIVE RULES:

1. "upsc": 
- Inclusion Criteria: Deep, macro-level analytical topics. Focuses heavily on the "why" and "how" behind the news. Includes editorials, international relations, major national policy debates, constitutional matters, comprehensive environmental issues, and socio-economic governance.
- Exclusion: Do not tag as 'upsc' if it is a purely superficial, 2-sentence announcement or simple corporate score update.

2. "banking":
- Inclusion Criteria: Focuses heavily on numbers, financial definitions, and institutional updates. Must feature terms like Repo Rate, inflation data, fiscal numbers, GDP percentages, corporate actions, mergers, insurance updates, or direct notifications/guidelines from the Reserve Bank of India (RBI), SEBI, or the Finance Ministry.
- Exclusion: Do not tag as 'banking' for general political news, defense exercises, or sports.

3. "ssc_cgl":
- Inclusion Criteria: Purely factual, direct, objective data. Focuses on the "who, what, and where". Must feature specific keys like national/international awards, sports winners, major tournaments, military/defense exercises, administrative appointments, state/central welfare schemes, and static factual general knowledge events.
- Exclusion: Do not tag as 'ssc_cgl' for complex, multi-page analytical economic editorials.

STRICT OVERLAP RULES:
- An article can have multiple tags ONLY if it legitimately overlaps (e.g., An RBI policy update that changes interest rates can be tagged as both ['banking', 'upsc'] if it contains deep economic analysis).
- If a piece of news is strictly a sports award or a military exercise, it must ONLY contain ['ssc_cgl'].

Your response must be an absolute, raw JSON object (with no markdown wrappers) matching this exact schema structure:
{
  "categories": ["upsc" | "banking" | "ssc_cgl"],
  "examMetrics": {
    "UPSC": { "imp": 15-96, "prob": 10-94, "pyqTopic": "Polity | Economy | Environment | IR | Science & Tech" },
    "Banking": { "imp": 15-96, "prob": 10-94, "pyqTopic": "RBI / Monetary Policy | Financial Mergers | Economic Indices | Schemes" },
    "SSC CGL": { "imp": 15-96, "prob": 10-94, "pyqTopic": "Awards / Books | Sports | Appointments / Summits | Static GK / Culture" }
  },
  "bulletPoints": ["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4"],
  "wordSummary": "A concise 100-word explanation of the core event.",
  "deepDive": "Structured markdown breaking down: Background, Current Conflict/Issue, Future Outlook.",
  "quiz": [
    {
      "question": "Sample conceptual question statement?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Simple, accessible breakdown of why the answer is correct."
    }
  ]
}
Do not invent facts. Stick strictly to the article content.
CRITICAL: You must output valid JSON. Any newlines inside string values MUST be escaped as \\n. Do NOT use literal newlines inside string values.`;

function formatEnrichedOutput(parsed, title, rawText) {
  const categories = normalizeExamCategories(parsed.categories);
  const resolvedCategories = categories.length > 0 ? categories : classifyExamCategories(title, rawText);
  const examMetrics = normalizeExamMetrics(parsed.examMetrics, title, rawText);
  const primaryExam = CATEGORY_TO_EXAM_LABEL[resolvedCategories[0]] || 'UPSC';
  const primary = examMetrics[primaryExam] || examMetrics.UPSC;

  return {
    ...parsed,
    categories: resolvedCategories,
    examMetrics,
    imp: primary.imp,
    prob: primary.prob,
    importanceScore: Number(parsed.importanceScore) || primary.imp,
    examProbabilityScore: Number(parsed.examProbabilityScore) || primary.prob
  };
}

function collectEnvKeys(numberedNames, legacyFallbackName) {
  const keys = numberedNames
    .map((name) => ({ name, value: (process.env[name] || '').trim() }))
    .filter((entry) => entry.value.length > 0);

  if (keys.length === 0 && legacyFallbackName) {
    const legacyValue = (process.env[legacyFallbackName] || '').trim();
    if (legacyValue.length > 0) {
      keys.push({ name: legacyFallbackName, value: legacyValue });
    }
  }
  return keys;
}

async function callGeminiWithKey(apiKey, userMessage, systemInstruction) {
  // Uses native Google Generative AI SDK so AQ.-prefixed keys authenticate properly
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction
  });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: userMessage }] }],
    generationConfig: { temperature: 0.2 }
  });

  return result.response.text();
}

async function callOpenAICompatibleProvider({ endpoint, model, apiKey, systemInstruction, userMessage, maxTokens, extraHeaders = {} }) {
  const body = {
    model,
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.2
  };
  if (maxTokens) body.max_tokens = maxTokens;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...extraHeaders
    },
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error?.message || data.message || `HTTP ${response.status}`;
    throw new Error(`HTTP ${response.status}: ${detail}`);
  }
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Malformed provider response');
  }

  return content;
}

async function runWithFallbackTiers(userMessage, systemInstruction, transform = (text) => text) {
  const tiers = [
    {
      label: 'Gemini',
      keys: collectEnvKeys(['GEMINI_API_KEY_1', 'GEMINI_API_KEY_2', 'GEMINI_API_KEY_3'], 'GEMINI_API_KEY'),
      invoke: (apiKey) => callGeminiWithKey(apiKey, userMessage, systemInstruction)
    },
    {
      label: 'Groq',
      keys: collectEnvKeys(['GROQ_API_KEY_1', 'GROQ_API_KEY_2'], 'GROQ_API_KEY'),
      invoke: (apiKey) => callOpenAICompatibleProvider({
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        model: 'llama-3.1-8b-instant',
        apiKey,
        systemInstruction,
        userMessage,
        maxTokens: 2500
      })
    },
    {
      label: 'Mistral',
      keys: collectEnvKeys(['MISTRAL_API_KEY_1', 'MISTRAL_API_KEY_2'], 'MISTRAL_API_KEY'),
      invoke: (apiKey) => callOpenAICompatibleProvider({
        endpoint: 'https://api.mistral.ai/v1/chat/completions',
        model: 'mistral-large-latest',
        apiKey,
        systemInstruction,
        userMessage
      })
    },
    {
      label: 'OpenRouter',
      keys: collectEnvKeys(['OPENROUTER_API_KEY_1', 'OPENROUTER_API_KEY_2'], 'OPENROUTER_API_KEY'),
      invoke: (apiKey) => callOpenAICompatibleProvider({
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        model: 'openrouter/auto',
        apiKey,
        systemInstruction,
        userMessage,
        maxTokens: 2500,
        extraHeaders: {
          'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:5173',
          'X-Title': 'NewsBrief'
        }
      })
    }
  ];

  for (const tier of tiers) {
    for (const { name, value } of tier.keys) {
      try {
        const rawText = await tier.invoke(value);
        const transformed = transform(rawText);
        return { ok: true, data: transformed };
      } catch (err) {
        console.warn(`[AI Warning] ${tier.label} (${name}) failed: ${err.message}`);
      }
    }
  }

  return { ok: false, data: null };
}

// Plain-text/markdown generation for interactive AI study drawer prompts
async function generateTextWithFallback(systemInstruction, userMessage) {
  const result = await runWithFallbackTiers(userMessage, systemInstruction, (text) => {
    const cleaned = String(text || '').trim();
    if (!cleaned) throw new Error('Empty AI text response');
    return cleaned;
  });

  if (result.ok) {
    return { success: true, text: result.data };
  }

  console.error('[AI Error] All 4 AI provider tiers exhausted for text prompt.');
  return { success: false, aiUnavailable: true, text: '' };
}

// 2. High-Availability 5-Tier Fallback Architecture (9 keys + Local PYQ Fallback)
async function generateEnrichedContentWithFallback(title, rawText) {
  const userMessage = `Title: ${title}\n\nContent:\n${rawText}`;
  const result = await runWithFallbackTiers(userMessage, SYSTEM_INSTRUCTION, cleanAndParseJSON);

  if (result.ok) {
    return formatEnrichedOutput(result.data, title, rawText);
  }

  console.error('[AI Error] All 4 AI provider tiers exhausted. Falling back to local PYQ scorer.');

  // Tier 5: Deterministic Local PYQ Fallback
  const categories = classifyExamCategories(title, rawText);
  const examMetrics = calculatePyqScores(title, rawText);
  const primaryExam = CATEGORY_TO_EXAM_LABEL[categories[0]] || 'UPSC';
  const primary = examMetrics[primaryExam] || examMetrics.UPSC;

  return {
    aiEnriched: false,
    categories,
    examMetrics,
    imp: primary.imp,
    prob: primary.prob,
    importanceScore: primary.imp,
    examProbabilityScore: primary.prob,
    bulletPoints: ['AI enrichment temporarily unavailable due to capacity limits.', 'Please read the full raw article below.'],
    wordSummary: 'Summarization failed because all AI providers exhausted their quotas or timed out. The system has preserved the original article content.',
    deepDive: 'Deep dive unavailable.',
    quiz: []
  };
}

// Ensure the module is completely backwards compatible with the scraper.js pipeline.
// scraper.js invokes askAI(prompt) and expects a raw JSON string back which it parses itself.
async function askAI(legacyPrompt) {
  // Extract Title and Content from the legacy scraper prompt
  let title = "News Article";
  let rawText = legacyPrompt;
  
  const titleMatch = legacyPrompt.match(/Title:\s*(.+)/i);
  if (titleMatch) title = titleMatch[1];
  
  const contentMatch = legacyPrompt.match(/Content:\n([\s\S]+?)(?=\nYour output must be valid JSON|$)/i);
  if (contentMatch) rawText = contentMatch[1].trim();

  // Execute the robust multi-tier fallback generator
  const enrichedObject = await generateEnrichedContentWithFallback(title, rawText);
  
  // Return stringified JSON to match the existing interface expected by scraper pipeline 
  // (which performs its own `const aiData = JSON.parse(cleanedResponse);`)
  return JSON.stringify(enrichedObject);
}

module.exports = { 
  generateEnrichedContentWithFallback, 
  generateTextWithFallback,
  askAI,
  cleanAndParseJSON,
  normalizeExamCategories,
  classifyExamCategories,
  categoriesToExamLabels
};
