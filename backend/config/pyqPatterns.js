const PYQ_PATTERNS = {
  UPSC: {
    baseImp: 34,
    baseProb: 26,
    topics: {
      Polity: {
        weight: 1.35,
        trendMultiplier: 1.18,
        keywords: [
          'constitution', 'supreme court', 'high court', 'parliament', 'lok sabha', 'rajya sabha',
          'amendment', 'ordinance', 'bill', 'act', 'federalism', 'governor', 'election commission',
          'fundamental rights', 'directive principles', 'judiciary', 'tribunal', 'cag', 'upsc',
          'panchayati raj', 'delimitation', 'speaker', 'anti-defection', 'article '
        ]
      },
      Economy: {
        weight: 1.25,
        trendMultiplier: 1.15,
        keywords: [
          'gdp', 'fiscal', 'monetary policy', 'inflation', 'rbi', 'budget', 'niti aayog',
          'finance commission', 'fdi', 'current account', 'balance of payments', 'gst',
          'subsidy', 'msp', 'disinvestment', 'sebi', 'infrastructure', 'pli scheme',
          'digital public infrastructure', 'upi', 'trade deficit'
        ]
      },
      Environment: {
        weight: 1.3,
        trendMultiplier: 1.22,
        keywords: [
          'climate change', 'cop', 'biodiversity', 'wildlife', 'national park', 'tiger reserve',
          'biosphere', 'ramsar', 'wetland', 'carbon', 'net zero', 'renewable', 'solar',
          'green hydrogen', 'forest', 'conservation', 'iucn', 'endangered', 'pollution',
          'mangrove', 'glacier', 'el nino', 'monsoon'
        ]
      },
      IR: {
        weight: 1.28,
        trendMultiplier: 1.16,
        keywords: [
          'bilateral', 'multilateral', 'diplomacy', 'treaty', 'summit', 'g20', 'brics',
          'quad', 'sco', 'asean', 'united nations', 'unsc', 'nato', 'imf', 'world bank',
          'wto', 'indo-pacific', 'foreign policy', 'geopolitics', 'sanctions', 'border',
          'maritime', 'fta', 'free trade'
        ]
      },
      'Science & Tech': {
        weight: 1.2,
        trendMultiplier: 1.14,
        keywords: [
          'isro', 'drdo', 'satellite', 'space', 'gaganyaan', 'chandrayaan', 'aditya',
          'quantum', 'artificial intelligence', 'semiconductor', 'biotechnology', 'crispr',
          'gene', 'vaccine', 'nuclear', 'fusion', 'cyber', 'missile', 'defence', 'defense',
          'submarine', 'supercomputer'
        ]
      }
    },
    lowYieldPenalties: [
      { keywords: ['celebrity', 'bollywood', 'box office', 'troll', 'viral video', 'gossip'], penalty: 14 },
      { keywords: ['ipl', 'match scorecard', 'fantasy', 'transfer rumour', 'hat-trick'], penalty: 10 },
      { keywords: ['horoscope', 'astrology', 'stock tip', 'multibagger', 'crypto meme'], penalty: 12 },
      { keywords: ['murder', 'robbery', 'theft', 'traffic jam', 'minor accident'], penalty: 9 }
    ]
  },

  Banking: {
    baseImp: 30,
    baseProb: 22,
    topics: {
      'RBI / Monetary Policy': {
        weight: 1.38,
        trendMultiplier: 1.22,
        keywords: [
          'rbi', 'reserve bank', 'repo rate', 'reverse repo', 'crr', 'slr', 'mpc',
          'monetary policy', 'liquidity', 'laff', 'sdf', 'msf', 'governor', 'forex',
          'foreign exchange', 'digital rupee', 'cbdc', 'upi', 'npci', 'payment',
          'nbfc', 'basel', 'npa', 'pca framework', 'ombudsman', 'kyc', 'aml'
        ]
      },
      'Financial Mergers': {
        weight: 1.26,
        trendMultiplier: 1.14,
        keywords: [
          'merger', 'acquisition', 'amalgamation', 'stake sale', 'ipo', 'fpo',
          'sebi', 'irdai', 'pfrda', 'mutual fund', 'bond', 'debenture', 'capital adequacy',
          'psu bank', 'private bank', 'small finance bank', 'rrb', 'fintech', 'lic',
          'credit rating', 'fitch', 'moody', 's&p', 'insolvency', 'ibc', 'nclt'
        ]
      },
      'Economic Indices': {
        weight: 1.3,
        trendMultiplier: 1.19,
        keywords: [
          'cpi', 'wpi', 'iip', 'pmi', 'inflation', 'gdp', 'gva', 'fiscal deficit',
          'current account deficit', 'trade balance', 'export', 'import', 'gst collection',
          'world bank forecast', 'imf projection', 'oecd', 'adb', 'sensex', 'nifty',
          'yield', 'core sector', 'unemployment'
        ]
      },
      Schemes: {
        weight: 1.22,
        trendMultiplier: 1.12,
        keywords: [
          'jan dhan', 'pmjdy', 'mudra', 'stand up india', 'atal pension', 'apy',
          'pmjjby', 'pmsby', 'kisan credit card', 'kcc', 'nabard', 'sidbi',
          'exim bank', 'nhb', 'ecgc', 'priority sector lending', 'psl', 'financial inclusion',
          'sovereign gold bond', 'mahila samman'
        ]
      }
    },
    lowYieldPenalties: [
      { keywords: ['celebrity', 'bollywood', 'cinema', 'actor', 'actress', 'trailer'], penalty: 14 },
      { keywords: ['cricket', 'football', 'ipl', 'tournament', 'medal', 'coach'], penalty: 11 },
      { keywords: ['election rally', 'delimitation', 'defamation', 'caste'], penalty: 8 },
      { keywords: ['murder', 'accident', 'weather forecast', 'temple'], penalty: 10 }
    ]
  },

  'SSC CGL': {
    baseImp: 28,
    baseProb: 21,
    topics: {
      'Awards / Books': {
        weight: 1.32,
        trendMultiplier: 1.18,
        keywords: [
          'award', 'prize', 'nobel', 'bharat ratna', 'padma', 'padma vibhushan',
          'padma bhushan', 'padma shri', 'booker', 'pulitzer', 'jnanpith', 'sahitya akademi',
          'dadasaheb phalke', 'oscar', 'grammy', 'ramon magsaysay', 'saraswati samman',
          'vyas samman', 'book', 'author', 'autobiography', 'biography'
        ]
      },
      Sports: {
        weight: 1.3,
        trendMultiplier: 1.2,
        keywords: [
          'olympic', 'paralympic', 'asian games', 'commonwealth', 'world cup',
          'championship', 'grand slam', 'wimbledon', 'chess', 'badminton', 'cricket',
          'hockey', 'athletics', 'gold medal', 'silver medal', 'bronze medal',
          'khelo india', 'arjuna award', 'khel ratna', 'dronacharya', 'fifa', 'bcci'
        ]
      },
      'Appointments / Summits': {
        weight: 1.28,
        trendMultiplier: 1.16,
        keywords: [
          'appointed', 'appointment', 'takes charge', 'sworn in', 'chief justice',
          'chief minister', 'governor', 'chairman', 'chairperson', 'director general',
          'ceo', 'brand ambassador', 'summit', 'host', 'venue', 'theme',
          'military exercise', 'joint exercise', 'naval exercise', 'yudh abhyas', 'malabar'
        ]
      },
      'Static GK / Culture': {
        weight: 1.24,
        trendMultiplier: 1.1,
        keywords: [
          'unesco', 'world heritage', 'gi tag', 'geographical indication', 'festival',
          'folk dance', 'classical dance', 'temple', 'monument', 'national park',
          'river', 'dam', 'census', 'capital', 'currency', 'international day',
          'index', 'ranking', 'scheme', 'yojana', 'portal', 'app launched', 'isro'
        ]
      }
    },
    lowYieldPenalties: [
      { keywords: ['editorial', 'opinion', 'philosophical', 'quarterly earnings', 'ebitda'], penalty: 10 },
      { keywords: ['repo rate basis points', 'yield curve', 'derivatives', 'bond auction'], penalty: 11 },
      { keywords: ['murder', 'robbery', 'traffic', 'rumour', 'gossip'], penalty: 12 }
    ]
  }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compileKeywordRegex(keyword) {
  const trimmed = keyword.trim();
  const escaped = escapeRegex(trimmed).replace(/\s+/g, '\\s+');
  return new RegExp(`\\b${escaped}\\b`, 'i');
}

const COMPILED_PATTERNS = Object.fromEntries(
  Object.entries(PYQ_PATTERNS).map(([examName, config]) => [
    examName,
    {
      ...config,
      topics: Object.fromEntries(
        Object.entries(config.topics).map(([topicName, topicCfg]) => [
          topicName,
          {
            ...topicCfg,
            matchers: topicCfg.keywords.map(compileKeywordRegex)
          }
        ])
      ),
      lowYieldPenalties: config.lowYieldPenalties.map((rule) => ({
        ...rule,
        matchers: rule.keywords.map(compileKeywordRegex)
      }))
    }
  ])
);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function deterministicHash(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function scoreExam(examName, config, titleLower, bodyLower, wordCount, hasNumbers, seedHash) {
  let bestTopic = Object.keys(config.topics)[0];
  let bestTopicScore = 0;
  let totalTopicSignal = 0;

  for (const [topicName, topicCfg] of Object.entries(config.topics)) {
    let rawMatches = 0;
    for (const matcher of topicCfg.matchers) {
      if (matcher.test(titleLower)) {
        rawMatches += 2.4;
      } else if (matcher.test(bodyLower)) {
        rawMatches += 1.0;
      }
    }

    const weighted = rawMatches * topicCfg.weight * topicCfg.trendMultiplier;
    totalTopicSignal += weighted;

    if (weighted > bestTopicScore) {
      bestTopicScore = weighted;
      bestTopic = topicName;
    }
  }

  // Secondary heuristics so sparse-keyword articles avoid flat 50/50 defaults
  const lengthSignal = Math.min(12, Math.floor(wordCount / 90));
  const titleRichness = Math.min(6, Math.floor(titleLower.split(/\s+/).filter(Boolean).length / 3));
  const dataDensityBonus = hasNumbers ? 3 : 0;

  let penalty = 0;
  const combined = `${titleLower} ${bodyLower}`;
  for (const rule of config.lowYieldPenalties) {
    if (rule.matchers.some((matcher) => matcher.test(combined))) {
      penalty += rule.penalty;
    }
  }

  // Per-exam deterministic variance (-3 to +4) based on title+content+exam
  const examSeed = deterministicHash(`${examName}:${titleLower.slice(0, 80)}:${seedHash}`);
  const jitter = (examSeed % 8) - 3;

  // Diminishing returns curve for high match counts
  const compressedSignal = totalTopicSignal > 0
    ? Math.min(52, 16 * Math.log2(1 + totalTopicSignal) + bestTopicScore * 1.4)
    : 0;

  const imp = clamp(
    config.baseImp + compressedSignal + lengthSignal + titleRichness + dataDensityBonus - penalty + jitter,
    15,
    96
  );

  const prob = clamp(
    config.baseProb + compressedSignal * 0.96 + (bestTopicScore * 1.2) + lengthSignal * 0.6 + dataDensityBonus - penalty * 1.05 + ((examSeed >> 3) % 7) - 3,
    10,
    94
  );

  return {
    imp,
    prob,
    pyqTopic: bestTopic
  };
}

/**
 * Deterministic PYQ-grounded scoring engine across UPSC, Banking, and SSC CGL.
 */
function calculatePyqScores(title = '', content = '') {
  const safeTitle = String(title || '').trim();
  const safeContent = String(content || '').trim();
  const titleLower = safeTitle.toLowerCase();
  const bodyLower = safeContent.toLowerCase();
  const wordCount = safeContent.split(/\s+/).filter(Boolean).length;
  const hasNumbers = /\d+(?:\.\d+)?%?/.test(`${safeTitle} ${safeContent.slice(0, 600)}`);
  const seedHash = deterministicHash(`${safeTitle}|${safeContent.slice(0, 200)}`);

  return {
    UPSC: scoreExam('UPSC', COMPILED_PATTERNS.UPSC, titleLower, bodyLower, wordCount, hasNumbers, seedHash),
    Banking: scoreExam('Banking', COMPILED_PATTERNS.Banking, titleLower, bodyLower, wordCount, hasNumbers, seedHash),
    'SSC CGL': scoreExam('SSC CGL', COMPILED_PATTERNS['SSC CGL'], titleLower, bodyLower, wordCount, hasNumbers, seedHash)
  };
}

function normalizeExamMetrics(rawMetrics, title = '', content = '') {
  const fallback = calculatePyqScores(title, content);
  if (!rawMetrics || typeof rawMetrics !== 'object') {
    return fallback;
  }

  const normalized = {};
  for (const examKey of ['UPSC', 'Banking', 'SSC CGL']) {
    const candidate = rawMetrics[examKey] || (examKey === 'SSC CGL' ? rawMetrics.SSC : undefined) || (examKey === 'Banking' ? rawMetrics.BANKING : undefined);
    if (candidate && typeof candidate === 'object') {
      const impVal = Number(candidate.imp);
      const probVal = Number(candidate.prob);
      normalized[examKey] = {
        imp: Number.isFinite(impVal) ? clamp(impVal, 15, 96) : fallback[examKey].imp,
        prob: Number.isFinite(probVal) ? clamp(probVal, 10, 94) : fallback[examKey].prob,
        pyqTopic: typeof candidate.pyqTopic === 'string' && candidate.pyqTopic.trim()
          ? candidate.pyqTopic.trim()
          : fallback[examKey].pyqTopic
      };
    } else {
      normalized[examKey] = fallback[examKey];
    }
  }

  return normalized;
}

module.exports = {
  PYQ_PATTERNS,
  calculatePyqScores,
  normalizeExamMetrics
};
