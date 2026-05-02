/**
 * Query Expander Module
 * Transforms a user's initial search prompt into structured search vectors
 * for multi-source routing and debate-driven analysis
 */

export interface SearchVector {
  keyword: string;
  weight: number; // 0-1, importance score
  category: "primary" | "secondary" | "context";
  relatedTerms: string[];
}

export interface ExpandedQuery {
  originalPrompt: string;
  vectors: SearchVector[];
  themes: string[];
  intent: "research" | "opportunity" | "risk" | "trend" | "competitive";
  timeframe: "immediate" | "short-term" | "medium-term" | "long-term";
  scope: "broad" | "focused" | "deep-dive";
}

/**
 * Expands a user query into structured search vectors
 * Uses deterministic rules to ensure reproducibility
 */
export function expandQuery(prompt: string): ExpandedQuery {
  const lowerPrompt = prompt.toLowerCase();
  
  // Deterministic intent detection
  const intent = detectIntent(lowerPrompt);
  const timeframe = detectTimeframe(lowerPrompt);
  const scope = detectScope(lowerPrompt);
  
  // Extract primary keywords
  const keywords = extractKeywords(prompt);
  
  // Generate search vectors with deterministic weighting
  const vectors = generateSearchVectors(keywords, intent);
  
  // Identify themes
  const themes = identifyThemes(vectors, intent);
  
  return {
    originalPrompt: prompt,
    vectors,
    themes,
    intent,
    timeframe,
    scope,
  };
}

/**
 * Deterministically detects user intent from query
 */
function detectIntent(query: string): ExpandedQuery["intent"] {
  const opportunityKeywords = ["opportunity", "potential", "emerging", "new", "startup", "invest"];
  const riskKeywords = ["risk", "threat", "concern", "problem", "failure", "decline"];
  const trendKeywords = ["trend", "trending", "momentum", "growth", "adoption"];
  const competitiveKeywords = ["competitor", "competitive", "vs", "comparison", "alternative"];
  const researchKeywords = ["research", "study", "analysis", "data", "report"];

  if (opportunityKeywords.some((kw) => query.includes(kw))) return "opportunity";
  if (riskKeywords.some((kw) => query.includes(kw))) return "risk";
  if (trendKeywords.some((kw) => query.includes(kw))) return "trend";
  if (competitiveKeywords.some((kw) => query.includes(kw))) return "competitive";
  if (researchKeywords.some((kw) => query.includes(kw))) return "research";
  
  return "research"; // default
}

/**
 * Deterministically detects timeframe preference
 */
function detectTimeframe(query: string): ExpandedQuery["timeframe"] {
  const immediateKeywords = ["now", "today", "immediate", "urgent"];
  const shortTermKeywords = ["week", "month", "quarter", "soon"];
  const mediumTermKeywords = ["year", "annual", "2024", "2025"];
  const longTermKeywords = ["future", "decade", "long-term", "strategic"];

  if (immediateKeywords.some((kw) => query.includes(kw))) return "immediate";
  if (shortTermKeywords.some((kw) => query.includes(kw))) return "short-term";
  if (mediumTermKeywords.some((kw) => query.includes(kw))) return "medium-term";
  if (longTermKeywords.some((kw) => query.includes(kw))) return "long-term";
  
  return "medium-term"; // default
}

/**
 * Deterministically detects scope preference
 */
function detectScope(query: string): ExpandedQuery["scope"] {
  const broadKeywords = ["overview", "landscape", "state of", "general"];
  const focusedKeywords = ["specific", "particular", "focused", "narrow"];
  const deepKeywords = ["deep", "detailed", "comprehensive", "thorough", "analysis"];

  if (deepKeywords.some((kw) => query.includes(kw))) return "deep-dive";
  if (focusedKeywords.some((kw) => query.includes(kw))) return "focused";
  if (broadKeywords.some((kw) => query.includes(kw))) return "broad";
  
  return "broad"; // default
}

/**
 * Extracts keywords from query using deterministic rules
 */
function extractKeywords(query: string): string[] {
  // Remove common stop words
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "have", "has", "do", "does", "did", "will", "would", "could", "should",
  ]);

  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word))
    .map((word) => word.replace(/[^\w]/g, ""));

  // Remove duplicates while preserving order
  return Array.from(new Set(words));
}

/**
 * Generates search vectors with deterministic weighting
 */
function generateSearchVectors(keywords: string[], intent: ExpandedQuery["intent"]): SearchVector[] {
  const vectors: SearchVector[] = [];
  
  // Primary keywords get higher weight
  keywords.slice(0, 3).forEach((keyword, index) => {
    vectors.push({
      keyword,
      weight: 1.0 - (index * 0.15), // Decreasing weight: 1.0, 0.85, 0.7
      category: "primary",
      relatedTerms: generateRelatedTerms(keyword, intent),
    });
  });

  // Secondary keywords get medium weight
  keywords.slice(3, 6).forEach((keyword, index) => {
    vectors.push({
      keyword,
      weight: 0.6 - (index * 0.1), // Decreasing weight: 0.6, 0.5, 0.4
      category: "secondary",
      relatedTerms: generateRelatedTerms(keyword, intent),
    });
  });

  // Remaining keywords get lower weight
  keywords.slice(6).forEach((keyword, index) => {
    vectors.push({
      keyword,
      weight: Math.max(0.2, 0.3 - (index * 0.05)), // Floor at 0.2
      category: "context",
      relatedTerms: [],
    });
  });

  return vectors;
}

/**
 * Generates related terms deterministically based on intent
 */
function generateRelatedTerms(keyword: string, intent: ExpandedQuery["intent"]): string[] {
  const relatedTermMap: Record<string, string[]> = {
    // Tech/AI related
    ai: ["artificial intelligence", "machine learning", "llm", "neural networks", "deep learning"],
    startup: ["venture", "founder", "series a", "vc", "equity"],
    web3: ["blockchain", "crypto", "defi", "nft", "ethereum"],
    
    // Market related
    market: ["industry", "sector", "vertical", "segment", "space"],
    growth: ["scaling", "expansion", "revenue", "traction", "adoption"],
    
    // Trend related
    trend: ["emerging", "momentum", "adoption curve", "inflection point"],
  };

  // Return related terms if keyword matches, otherwise generate generic ones
  if (relatedTermMap[keyword]) {
    return relatedTermMap[keyword];
  }

  // Generate generic related terms based on intent
  const intentRelated: Record<ExpandedQuery["intent"], string[]> = {
    opportunity: ["potential", "emerging", "untapped", "new market"],
    risk: ["challenge", "threat", "concern", "vulnerability"],
    trend: ["momentum", "adoption", "growth", "inflection"],
    competitive: ["alternative", "comparison", "differentiation"],
    research: ["analysis", "data", "study", "insight"],
  };

  return intentRelated[intent] || [];
}

/**
 * Identifies high-level themes from search vectors
 */
function identifyThemes(vectors: SearchVector[], intent: ExpandedQuery["intent"]): string[] {
  const themes: Set<string> = new Set();

  // Add intent-based theme
  themes.add(intent);

  // Add keyword-based themes
  vectors.forEach((vector) => {
    if (vector.keyword.includes("ai") || vector.keyword.includes("machine")) {
      themes.add("artificial-intelligence");
    }
    if (vector.keyword.includes("startup") || vector.keyword.includes("founder")) {
      themes.add("entrepreneurship");
    }
    if (vector.keyword.includes("market") || vector.keyword.includes("industry")) {
      themes.add("market-analysis");
    }
    if (vector.keyword.includes("tech")) {
      themes.add("technology");
    }
  });

  return Array.from(themes);
}
