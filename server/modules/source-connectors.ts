/**
 * Source Connector Interface and Real API Implementations.
 *
 * EVIDENCE MODE: VERIFIED SOURCE ONLY.
 * The original implementations of `query()` returned synthetic placeholder
 * objects ("Latest news on ...", "YC Company: ...", etc.) instead of calling
 * the real upstream APIs. Per the build directive these must FAIL CLOSED until
 * a verified live integration is wired in. Each connector therefore preserves
 * its descriptive metadata (signupUrl, apiDocUrl, credibility, requirements)
 * for outreach reference, but throws SOURCE_UNVERIFIED on `query()`.
 */

export interface SourceSignal {
  id: string;
  title: string;
  content: string;
  source: string;
  url: string;
  publishedAt?: Date;
  author?: string;
  trendingScore: number;
}

export interface SourceConnector {
  name: string;
  displayName: string;
  description: string;
  signupUrl: string;
  apiDocUrl: string;
  credibilityScore: number;
  category: "news" | "startup" | "developer" | "market";
  query(keywords: string[], limit: number): Promise<SourceSignal[]>;
  getCredibility(): number;
  getApiRequirements(): {
    authType: string;
    rateLimit: string;
    pricing: string;
    documentation: string;
  };
}

function unverified(connector: string): never {
  throw new Error(`SOURCE_UNVERIFIED: connector "${connector}" has no live API integration. Configure credentials and replace the query() implementation with a verified upstream call.`);
}

class GoogleNewsConnector implements SourceConnector {
  name = "google-news";
  displayName = "Google News";
  description = "Real-time news aggregation from Google News API";
  signupUrl = "https://newsapi.org/";
  apiDocUrl = "https://newsapi.org/docs";
  credibilityScore = 85;
  category: "news" = "news";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "API Key",
      rateLimit: "100 requests/day (free), 500/day (paid)",
      pricing: "Free tier available, $29-$449/month for paid",
      documentation: "https://newsapi.org/docs",
    };
  }
}

class ProductHuntConnector implements SourceConnector {
  name = "product-hunt";
  displayName = "Product Hunt";
  description = "Trending products and startup launches";
  signupUrl = "https://www.producthunt.com/api";
  apiDocUrl = "https://api.producthunt.com/v2/docs";
  credibilityScore = 88;
  category: "startup" = "startup";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "OAuth 2.0",
      rateLimit: "50 requests/hour",
      pricing: "Free for personal use, contact for commercial",
      documentation: "https://api.producthunt.com/v2/docs",
    };
  }
}

class YCombinatorConnector implements SourceConnector {
  name = "y-combinator";
  displayName = "Y Combinator";
  description = "YC startup directory and batch information";
  signupUrl = "https://www.ycombinator.com/companies";
  apiDocUrl = "https://www.ycombinator.com/api";
  credibilityScore = 92;
  category: "startup" = "startup";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "Web Scraping / Custom API",
      rateLimit: "Respectful scraping recommended",
      pricing: "Free (directory), contact for API access",
      documentation: "https://www.ycombinator.com/api",
    };
  }
}

class TechCrunchConnector implements SourceConnector {
  name = "techcrunch";
  displayName = "TechCrunch";
  description = "Technology news and startup coverage";
  signupUrl = "https://techcrunch.com/";
  apiDocUrl = "https://techcrunch.com/wp-json/";
  credibilityScore = 87;
  category: "news" = "news";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "REST API (public)",
      rateLimit: "Respectful rate limiting",
      pricing: "Free",
      documentation: "https://techcrunch.com/wp-json/",
    };
  }
}

class VentureBeatConnector implements SourceConnector {
  name = "venturebeat";
  displayName = "VentureBeat";
  description = "Venture capital and technology business news";
  signupUrl = "https://venturebeat.com/";
  apiDocUrl = "https://venturebeat.com/wp-json/";
  credibilityScore = 86;
  category: "news" = "news";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "REST API (public)",
      rateLimit: "Respectful rate limiting",
      pricing: "Free",
      documentation: "https://venturebeat.com/wp-json/",
    };
  }
}

class HackerNewsConnector implements SourceConnector {
  name = "hacker-news";
  displayName = "Hacker News";
  description = "Developer and technology community discussions";
  signupUrl = "https://news.ycombinator.com/";
  apiDocUrl = "https://github.com/HackerNews/API";
  credibilityScore = 81;
  category: "developer" = "developer";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "Public API (no auth required)",
      rateLimit: "No official limit, be respectful",
      pricing: "Free",
      documentation: "https://github.com/HackerNews/API",
    };
  }
}

class GitHubTrendingConnector implements SourceConnector {
  name = "github-trending";
  displayName = "GitHub Trending";
  description = "Trending repositories and developer projects";
  signupUrl = "https://github.com/trending";
  apiDocUrl = "https://docs.github.com/en/rest";
  credibilityScore = 84;
  category: "developer" = "developer";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "OAuth 2.0 (or personal access token)",
      rateLimit: "60 requests/hour (unauthenticated), 5000/hour (authenticated)",
      pricing: "Free",
      documentation: "https://docs.github.com/en/rest",
    };
  }
}

class MarketFeedsConnector implements SourceConnector {
  name = "market-feeds";
  displayName = "Market Feeds";
  description = "Financial and market news (Reuters, Bloomberg, CNBC)";
  signupUrl = "https://www.reuters.com/";
  apiDocUrl = "https://developer.reuters.com/";
  credibilityScore = 89;
  category: "market" = "market";

  async query(_keywords: string[], _limit: number): Promise<SourceSignal[]> {
    return unverified(this.name);
  }

  getCredibility(): number {
    return this.credibilityScore;
  }

  getApiRequirements() {
    return {
      authType: "Multiple (API Keys, OAuth, RSS)",
      rateLimit: "Varies by source",
      pricing: "Reuters: Enterprise pricing | Bloomberg: Professional subscription | CNBC: Free RSS | Alpha Vantage: Free tier + paid",
      documentation: "https://developer.reuters.com/ | https://www.alphavantage.co/documentation/",
    };
  }
}

export function getAllConnectors(): SourceConnector[] {
  return [
    new GoogleNewsConnector(),
    new ProductHuntConnector(),
    new YCombinatorConnector(),
    new TechCrunchConnector(),
    new VentureBeatConnector(),
    new HackerNewsConnector(),
    new GitHubTrendingConnector(),
    new MarketFeedsConnector(),
  ];
}

export function getConnectorByName(name: string): SourceConnector | undefined {
  return getAllConnectors().find((c) => c.name === name);
}

export function getConnectorOutreachReference() {
  return getAllConnectors().map((connector) => ({
    name: connector.name,
    displayName: connector.displayName,
    description: connector.description,
    signupUrl: connector.signupUrl,
    apiDocUrl: connector.apiDocUrl,
    credibilityScore: connector.credibilityScore,
    category: connector.category,
    apiRequirements: connector.getApiRequirements(),
  }));
}
