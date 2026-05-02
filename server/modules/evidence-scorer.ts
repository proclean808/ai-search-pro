/**
 * Evidence Scorer Module
 * Deterministically scores evidence signals based on multiple factors
 * Ensures reproducible, auditable scoring without randomness
 */

export interface ScoringFactors {
  sourceCredibility: number; // 0-100
  recency: number; // 0-100 (newer = higher)
  relevance: number; // 0-100 (how well it matches query vectors)
  momentum: number; // 0-100 (trending/viral signals)
  corroboration: number; // 0-100 (how many sources report similar)
  authorityLevel: number; // 0-100 (author expertise/reputation)
}

export interface ScoredEvidence {
  signalId: string;
  title: string;
  source: string;
  url: string;
  factors: ScoringFactors;
  overallScore: number; // 0-100, weighted combination
  scoreBreakdown: Record<string, number>; // For transparency
  reasoning: string; // Explanation of score
}

/**
 * Deterministic source credibility scores
 * Based on source type and historical reliability
 */
const SOURCE_CREDIBILITY_SCORES: Record<string, number> = {
  "google-news": 85,
  "techcrunch": 82,
  "venturebeat": 80,
  "hacker-news": 75,
  "product-hunt": 70,
  "y-combinator": 88,
  "github-trending": 78,
  "reuters": 90,
  "bloomberg": 89,
  "cnbc": 87,
  "medium": 60,
  "twitter": 55,
  "reddit": 50,
};

/**
 * Scores evidence based on multiple deterministic factors
 */
export function scoreEvidence(
  signalId: string,
  title: string,
  source: string,
  url: string,
  publishedAt: Date | null,
  author: string | null,
  relevanceToQuery: number, // 0-100
  trendingScore: number, // 0-100
  corroborationCount: number, // number of sources reporting similar
): ScoredEvidence {
  // Calculate individual factors deterministically
  const sourceCredibility = calculateSourceCredibility(source);
  const recency = calculateRecency(publishedAt);
  const relevance = Math.min(100, Math.max(0, relevanceToQuery));
  const momentum = calculateMomentum(trendingScore);
  const corroboration = calculateCorroboration(corroborationCount);
  const authorityLevel = calculateAuthorityLevel(author, source);

  const factors: ScoringFactors = {
    sourceCredibility,
    recency,
    relevance,
    momentum,
    corroboration,
    authorityLevel,
  };

  // Calculate weighted overall score
  const overallScore = calculateWeightedScore(factors);

  // Generate reasoning
  const reasoning = generateScoreReasoning(factors, overallScore);

  return {
    signalId,
    title,
    source,
    url,
    factors,
    overallScore,
    scoreBreakdown: {
      sourceCredibility,
      recency,
      relevance,
      momentum,
      corroboration,
      authorityLevel,
    },
    reasoning,
  };
}

/**
 * Deterministically calculates source credibility (0-100)
 */
function calculateSourceCredibility(source: string): number {
  const normalizedSource = source.toLowerCase().replace(/\s+/g, "-");
  return SOURCE_CREDIBILITY_SCORES[normalizedSource] || 65; // Default mid-range
}

/**
 * Deterministically calculates recency score (0-100)
 * Newer articles score higher, with exponential decay
 */
function calculateRecency(publishedAt: Date | null): number {
  if (!publishedAt) return 50; // Unknown date = neutral score

  const now = new Date();
  const ageInDays = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24);

  // Exponential decay: fresh = 100, older = lower
  // Half-life of 30 days
  const halfLife = 30;
  const decayFactor = Math.pow(0.5, ageInDays / halfLife);
  return Math.round(decayFactor * 100);
}

/**
 * Deterministically calculates momentum score (0-100)
 * Based on trending indicators
 */
function calculateMomentum(trendingScore: number): number {
  // Clamp to 0-100 range
  return Math.min(100, Math.max(0, Math.round(trendingScore)));
}

/**
 * Deterministically calculates corroboration score (0-100)
 * More sources reporting = higher score
 */
function calculateCorroboration(corroborationCount: number): number {
  // Logarithmic scale: 1 source = 20, 10 sources = 80, 100+ sources = 100
  if (corroborationCount === 0) return 20;
  if (corroborationCount === 1) return 30;
  if (corroborationCount <= 3) return 50;
  if (corroborationCount <= 10) return 75;
  if (corroborationCount <= 30) return 90;
  return 100;
}

/**
 * Deterministically calculates authority level (0-100)
 * Based on author reputation and source tier
 */
function calculateAuthorityLevel(author: string | null, source: string): number {
  let baseAuthority = 50; // Default

  // Boost for known authoritative sources
  const authoritativeSources = ["y-combinator", "techcrunch", "venturebeat", "reuters", "bloomberg"];
  if (authoritativeSources.some((s) => source.toLowerCase().includes(s))) {
    baseAuthority = 80;
  }

  // Boost for known authoritative authors (deterministic list)
  const authoritativeAuthors = [
    "paul graham",
    "sam altman",
    "sarah lacy",
    "mike butcher",
    "frederic lardinois",
  ];
  if (author && authoritativeAuthors.some((a) => author.toLowerCase().includes(a))) {
    baseAuthority = Math.min(100, baseAuthority + 20);
  }

  return baseAuthority;
}

/**
 * Calculates weighted overall score deterministically
 * Weights are fixed and auditable
 */
function calculateWeightedScore(factors: ScoringFactors): number {
  // Fixed weights that sum to 1.0
  const weights = {
    sourceCredibility: 0.25, // 25% - source matters most
    relevance: 0.25, // 25% - relevance is equally important
    recency: 0.15, // 15% - freshness matters
    authorityLevel: 0.15, // 15% - author expertise
    momentum: 0.12, // 12% - trending signals
    corroboration: 0.08, // 8% - confirmation from others
  };

  const weighted =
    factors.sourceCredibility * weights.sourceCredibility +
    factors.relevance * weights.relevance +
    factors.recency * weights.recency +
    factors.authorityLevel * weights.authorityLevel +
    factors.momentum * weights.momentum +
    factors.corroboration * weights.corroboration;

  return Math.round(weighted);
}

/**
 * Generates human-readable reasoning for the score
 */
function generateScoreReasoning(factors: ScoringFactors, overallScore: number): string {
  const parts: string[] = [];

  // Source credibility
  if (factors.sourceCredibility >= 85) {
    parts.push("highly credible source");
  } else if (factors.sourceCredibility >= 70) {
    parts.push("reputable source");
  } else {
    parts.push("moderate source credibility");
  }

  // Recency
  if (factors.recency >= 80) {
    parts.push("very recent");
  } else if (factors.recency >= 50) {
    parts.push("reasonably recent");
  } else {
    parts.push("older content");
  }

  // Relevance
  if (factors.relevance >= 80) {
    parts.push("highly relevant to query");
  } else if (factors.relevance >= 60) {
    parts.push("relevant to query");
  }

  // Momentum
  if (factors.momentum >= 70) {
    parts.push("trending signal");
  }

  // Authority
  if (factors.authorityLevel >= 80) {
    parts.push("authoritative author");
  }

  return `${parts.join(", ")}. Overall confidence: ${overallScore}%.`;
}

/**
 * Calculates relevance score between evidence and query vectors
 * Uses deterministic keyword matching
 */
export function calculateRelevance(
  title: string,
  content: string,
  queryVectors: Array<{ keyword: string; weight: number }>,
): number {
  const text = `${title} ${content}`.toLowerCase();
  let totalRelevance = 0;
  let totalWeight = 0;

  queryVectors.forEach((vector) => {
    const keyword = vector.keyword.toLowerCase();
    
    // Count keyword occurrences
    const occurrences = (text.match(new RegExp(`\\b${keyword}\\b`, "g")) || []).length;
    
    // Boost for exact phrase matches
    const phraseBoost = text.includes(keyword) ? 1.5 : 1.0;
    
    // Calculate relevance contribution
    const relevanceContribution = Math.min(100, occurrences * 10) * vector.weight * phraseBoost;
    
    totalRelevance += relevanceContribution;
    totalWeight += vector.weight;
  });

  if (totalWeight === 0) return 0;
  
  return Math.min(100, Math.round(totalRelevance / totalWeight));
}
