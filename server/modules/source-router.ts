/**
 * Source Router Module
 * Intelligently routes queries to appropriate data sources based on intent and scope
 * Uses deterministic rules for reproducible source selection
 */

import type { ExpandedQuery } from "./query-expander";

export interface SourceRoute {
  sourceName: string;
  priority: number; // 0-100, higher = query first
  reasoning: string;
  parameters?: Record<string, any>;
}

export interface RoutingDecision {
  query: ExpandedQuery;
  selectedSources: SourceRoute[];
  reasoning: string;
}

/**
 * Source capability matrix - which sources are best for which intents
 */
const SOURCE_CAPABILITIES: Record<string, Record<string, number>> = {
  "google-news": {
    research: 90,
    opportunity: 75,
    risk: 80,
    trend: 85,
    competitive: 70,
  },
  "product-hunt": {
    research: 70,
    opportunity: 95,
    risk: 60,
    trend: 90,
    competitive: 75,
  },
  "y-combinator": {
    research: 85,
    opportunity: 90,
    risk: 75,
    trend: 80,
    competitive: 80,
  },
  "techcrunch": {
    research: 85,
    opportunity: 85,
    risk: 80,
    trend: 90,
    competitive: 85,
  },
  "venturebeat": {
    research: 80,
    opportunity: 85,
    risk: 85,
    trend: 85,
    competitive: 80,
  },
  "hacker-news": {
    research: 80,
    opportunity: 75,
    risk: 70,
    trend: 85,
    competitive: 75,
  },
  "github-trending": {
    research: 75,
    opportunity: 80,
    risk: 65,
    trend: 90,
    competitive: 70,
  },
  "market-feeds": {
    research: 85,
    opportunity: 80,
    risk: 90,
    trend: 75,
    competitive: 85,
  },
};

/**
 * Routes a query to appropriate sources based on deterministic rules
 */
export function routeQuery(query: ExpandedQuery): RoutingDecision {
  const selectedSources: SourceRoute[] = [];
  const reasoning: string[] = [];

  // Determine which sources to use based on intent
  const intentBasedSources = selectSourcesByIntent(query.intent);
  selectedSources.push(...intentBasedSources);
  reasoning.push(`Intent "${query.intent}" routes to: ${intentBasedSources.map((s) => s.sourceName).join(", ")}`);

  // Adjust priorities based on scope
  adjustForScope(selectedSources, query.scope);
  reasoning.push(`Scope "${query.scope}" adjusts source priorities`);

  // Adjust based on timeframe
  adjustForTimeframe(selectedSources, query.timeframe);
  reasoning.push(`Timeframe "${query.timeframe}" influences freshness requirements`);

  // Adjust based on keywords
  const keywordAdjustments = adjustForKeywords(selectedSources, query.vectors);
  if (keywordAdjustments.length > 0) {
    reasoning.push(`Keywords trigger specialized sources: ${keywordAdjustments.join(", ")}`);
  }

  // Sort by priority
  selectedSources.sort((a, b) => b.priority - a.priority);

  // Ensure we have at least 3 sources, at most 8
  const finalSources = selectedSources.slice(0, 8);
  if (finalSources.length < 3) {
    // Add fallback sources
    const fallbackSources = selectFallbackSources(finalSources.map((s) => s.sourceName));
    finalSources.push(...fallbackSources);
  }

  return {
    query,
    selectedSources: finalSources,
    reasoning: reasoning.join(" → "),
  };
}

/**
 * Deterministically selects sources based on intent
 */
function selectSourcesByIntent(intent: string): SourceRoute[] {
  const sources: SourceRoute[] = [];

  switch (intent) {
    case "opportunity":
      sources.push(
        { sourceName: "product-hunt", priority: 95, reasoning: "Best for new product opportunities" },
        { sourceName: "y-combinator", priority: 90, reasoning: "Startup ecosystem insights" },
        { sourceName: "techcrunch", priority: 85, reasoning: "Emerging company coverage" },
        { sourceName: "venturebeat", priority: 80, reasoning: "Investment and growth signals" },
        { sourceName: "github-trending", priority: 75, reasoning: "Developer interest indicators" }
      );
      break;

    case "risk":
      sources.push(
        { sourceName: "market-feeds", priority: 95, reasoning: "Market downturns and crises" },
        { sourceName: "venturebeat", priority: 85, reasoning: "Company challenges and failures" },
        { sourceName: "techcrunch", priority: 80, reasoning: "Industry disruptions" },
        { sourceName: "google-news", priority: 75, reasoning: "Breaking news and alerts" },
        { sourceName: "hacker-news", priority: 70, reasoning: "Technical vulnerabilities" }
      );
      break;

    case "trend":
      sources.push(
        { sourceName: "github-trending", priority: 90, reasoning: "Developer adoption trends" },
        { sourceName: "product-hunt", priority: 88, reasoning: "Consumer trend signals" },
        { sourceName: "hacker-news", priority: 85, reasoning: "Tech community trends" },
        { sourceName: "techcrunch", priority: 80, reasoning: "Industry trend coverage" },
        { sourceName: "google-news", priority: 75, reasoning: "General trend reporting" }
      );
      break;

    case "competitive":
      sources.push(
        { sourceName: "techcrunch", priority: 90, reasoning: "Competitor announcements" },
        { sourceName: "venturebeat", priority: 85, reasoning: "Competitive landscape" },
        { sourceName: "product-hunt", priority: 80, reasoning: "Competitive products" },
        { sourceName: "github-trending", priority: 75, reasoning: "Competitor tech stacks" },
        { sourceName: "y-combinator", priority: 70, reasoning: "Competitor funding" }
      );
      break;

    case "research":
    default:
      sources.push(
        { sourceName: "google-news", priority: 85, reasoning: "Comprehensive news coverage" },
        { sourceName: "techcrunch", priority: 82, reasoning: "In-depth analysis" },
        { sourceName: "venturebeat", priority: 80, reasoning: "Industry research" },
        { sourceName: "y-combinator", priority: 78, reasoning: "Founder perspectives" },
        { sourceName: "hacker-news", priority: 75, reasoning: "Technical depth" }
      );
      break;
  }

  return sources;
}

/**
 * Adjusts source priorities based on scope
 */
function adjustForScope(sources: SourceRoute[], scope: string): void {
  if (scope === "deep-dive") {
    // Boost sources with detailed analysis
    sources.forEach((source) => {
      if (["techcrunch", "venturebeat", "y-combinator"].includes(source.sourceName)) {
        source.priority += 10;
      }
    });
  } else if (scope === "focused") {
    // Boost specialized sources
    sources.forEach((source) => {
      if (["product-hunt", "github-trending"].includes(source.sourceName)) {
        source.priority += 5;
      }
    });
  }
  // broad scope: no adjustment needed
}

/**
 * Adjusts source priorities based on timeframe
 */
function adjustForTimeframe(sources: SourceRoute[], timeframe: string): void {
  if (timeframe === "immediate") {
    // Boost real-time sources
    sources.forEach((source) => {
      if (["google-news", "hacker-news"].includes(source.sourceName)) {
        source.priority += 15;
      }
    });
  } else if (timeframe === "long-term") {
    // Boost sources with historical depth
    sources.forEach((source) => {
      if (["venturebeat", "y-combinator", "techcrunch"].includes(source.sourceName)) {
        source.priority += 10;
      }
    });
  }
}

/**
 * Adjusts sources based on specific keywords
 */
function adjustForKeywords(sources: SourceRoute[], vectors: Array<{ keyword: string; weight: number }>): string[] {
  const adjustments: string[] = [];

  vectors.forEach((vector) => {
    const keyword = vector.keyword.toLowerCase();

    // AI/ML keywords
    if (keyword.includes("ai") || keyword.includes("machine") || keyword.includes("llm")) {
      // Boost GitHub and HN
      sources.forEach((source) => {
        if (source.sourceName === "github-trending") source.priority += 20;
        if (source.sourceName === "hacker-news") source.priority += 15;
      });
      adjustments.push("AI/ML detection");
    }

    // Startup keywords
    if (keyword.includes("startup") || keyword.includes("founder") || keyword.includes("venture")) {
      // Boost Y Combinator
      sources.forEach((source) => {
        if (source.sourceName === "y-combinator") source.priority += 20;
      });
      adjustments.push("Startup detection");
    }

    // Product keywords
    if (keyword.includes("product") || keyword.includes("launch") || keyword.includes("release")) {
      // Boost Product Hunt
      sources.forEach((source) => {
        if (source.sourceName === "product-hunt") source.priority += 20;
      });
      adjustments.push("Product detection");
    }

    // Market/finance keywords
    if (keyword.includes("market") || keyword.includes("finance") || keyword.includes("invest")) {
      // Boost market feeds
      sources.forEach((source) => {
        if (source.sourceName === "market-feeds") source.priority += 20;
      });
      adjustments.push("Market detection");
    }
  });

  return adjustments;
}

/**
 * Selects fallback sources to ensure minimum coverage
 */
function selectFallbackSources(alreadySelected: string[]): SourceRoute[] {
  const allSources = [
    "google-news",
    "product-hunt",
    "y-combinator",
    "techcrunch",
    "venturebeat",
    "hacker-news",
    "github-trending",
    "market-feeds",
  ];

  const fallback: SourceRoute[] = [];

  for (const source of allSources) {
    if (!alreadySelected.includes(source) && fallback.length < 3) {
      fallback.push({
        sourceName: source,
        priority: 50,
        reasoning: "Fallback source for coverage",
      });
    }
  }

  return fallback;
}

/**
 * Gets source-specific query parameters
 */
export function getSourceParameters(source: string, query: ExpandedQuery): Record<string, any> {
  const keywords = query.vectors.map((v) => v.keyword).join(" ");

  switch (source) {
    case "product-hunt":
      return {
        query: keywords,
        sort: "trending",
        limit: 20,
      };

    case "y-combinator":
      return {
        query: keywords,
        batch: "latest",
        limit: 15,
      };

    case "github-trending":
      return {
        query: keywords,
        language: "all",
        since: "weekly",
        limit: 20,
      };

    case "hacker-news":
      return {
        query: keywords,
        sort: "points",
        limit: 25,
      };

    case "google-news":
      return {
        query: keywords,
        sort: "date",
        limit: 30,
      };

    default:
      return {
        query: keywords,
        limit: 20,
      };
  }
}
