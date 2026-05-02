import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Copy } from "lucide-react";
import { useState } from "react";

const integrations = [
  {
    name: "Google News",
    connector: "google-news",
    description: "Real-time news aggregation from Google News API",
    signupUrl: "https://newsapi.org/",
    apiDocUrl: "https://newsapi.org/docs",
    credibility: 85,
    category: "news",
    authType: "API Key",
    rateLimit: "100 requests/day (free), 500/day (paid)",
    pricing: "Free tier available, $29-$449/month for paid",
  },
  {
    name: "Product Hunt",
    connector: "product-hunt",
    description: "Trending products and startup launches",
    signupUrl: "https://www.producthunt.com/api",
    apiDocUrl: "https://api.producthunt.com/v2/docs",
    credibility: 88,
    category: "startup",
    authType: "OAuth 2.0",
    rateLimit: "50 requests/hour",
    pricing: "Free for personal use, contact for commercial",
  },
  {
    name: "Y Combinator",
    connector: "y-combinator",
    description: "YC startup directory and batch information",
    signupUrl: "https://www.ycombinator.com/companies",
    apiDocUrl: "https://www.ycombinator.com/api",
    credibility: 92,
    category: "startup",
    authType: "Web Scraping / Custom API",
    rateLimit: "Respectful scraping recommended",
    pricing: "Free (directory), contact for API access",
  },
  {
    name: "TechCrunch",
    connector: "techcrunch",
    description: "Technology news and startup coverage",
    signupUrl: "https://techcrunch.com/",
    apiDocUrl: "https://techcrunch.com/wp-json/",
    credibility: 87,
    category: "news",
    authType: "REST API (public)",
    rateLimit: "Respectful rate limiting",
    pricing: "Free",
  },
  {
    name: "VentureBeat",
    connector: "venturebeat",
    description: "Venture capital and technology business news",
    signupUrl: "https://venturebeat.com/",
    apiDocUrl: "https://venturebeat.com/wp-json/",
    credibility: 86,
    category: "news",
    authType: "REST API (public)",
    rateLimit: "Respectful rate limiting",
    pricing: "Free",
  },
  {
    name: "Hacker News",
    connector: "hacker-news",
    description: "Developer and technology community discussions",
    signupUrl: "https://news.ycombinator.com/",
    apiDocUrl: "https://github.com/HackerNews/API",
    credibility: 81,
    category: "developer",
    authType: "Public API (no auth required)",
    rateLimit: "No official limit, be respectful",
    pricing: "Free",
  },
  {
    name: "GitHub Trending",
    connector: "github-trending",
    description: "Trending repositories and developer projects",
    signupUrl: "https://github.com/trending",
    apiDocUrl: "https://docs.github.com/en/rest",
    credibility: 84,
    category: "developer",
    authType: "OAuth 2.0 (or personal access token)",
    rateLimit: "60 requests/hour (unauthenticated), 5000/hour (authenticated)",
    pricing: "Free",
  },
  {
    name: "Market Feeds",
    connector: "market-feeds",
    description: "Financial and market news (Reuters, Bloomberg, CNBC)",
    signupUrl: "https://www.reuters.com/",
    apiDocUrl: "https://developer.reuters.com/",
    credibility: 89,
    category: "market",
    authType: "Multiple (API Keys, OAuth, RSS)",
    rateLimit: "Varies by source",
    pricing: "Reuters: Enterprise | Bloomberg: Professional | CNBC: Free RSS | Alpha Vantage: Free tier + paid",
  },
];

export default function IntegrationReference() {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const copyToClipboard = (text: string, url: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const categoryColors: Record<string, string> = {
    news: "bg-blue-500/20 text-blue-300 border-blue-500/50",
    startup: "bg-emerald-500/20 text-emerald-300 border-emerald-500/50",
    developer: "bg-purple-500/20 text-purple-300 border-purple-500/50",
    market: "bg-orange-500/20 text-orange-300 border-orange-500/50",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-emerald-400 mb-2">API Integration Reference</h1>
          <p className="text-slate-400">
            Complete outreach guide for integrating real data sources. Use these links and credentials for initial service integration calls.
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mb-12">
          <Card className="bg-slate-800/50 border-emerald-500/20 p-4">
            <p className="text-sm text-slate-400">Total Sources</p>
            <p className="text-3xl font-bold text-emerald-400">{integrations.length}</p>
          </Card>
          <Card className="bg-slate-800/50 border-emerald-500/20 p-4">
            <p className="text-sm text-slate-400">Avg Credibility</p>
            <p className="text-3xl font-bold text-sapphire-400">
              {Math.round(integrations.reduce((sum, i) => sum + i.credibility, 0) / integrations.length)}
            </p>
          </Card>
          <Card className="bg-slate-800/50 border-emerald-500/20 p-4">
            <p className="text-sm text-slate-400">Free Tier</p>
            <p className="text-3xl font-bold text-emerald-400">
              {integrations.filter((i) => i.pricing.includes("Free")).length}
            </p>
          </Card>
          <Card className="bg-slate-800/50 border-emerald-500/20 p-4">
            <p className="text-sm text-slate-400">Auth Types</p>
            <p className="text-3xl font-bold text-sapphire-400">{new Set(integrations.map((i) => i.authType)).size}</p>
          </Card>
        </div>

        {/* Integration Cards */}
        <div className="space-y-6">
          {integrations.map((integration) => (
            <Card key={integration.connector} className="bg-slate-800/50 border-emerald-500/20 p-6 hover:border-emerald-500/50 transition">
              <div className="grid grid-cols-12 gap-6">
                {/* Left Column */}
                <div className="col-span-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-emerald-400">{integration.name}</h3>
                      <p className="text-sm text-slate-400 mt-1">{integration.description}</p>
                    </div>
                    <Badge className={`${categoryColors[integration.category]} border`}>
                      {integration.category}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-slate-500 uppercase">Credibility Score</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-700/50 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-emerald-500 to-sapphire-500 h-2 rounded-full"
                            style={{ width: `${integration.credibility}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-emerald-400">{integration.credibility}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Middle Column */}
                <div className="col-span-4 space-y-3">
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">Authentication</p>
                    <p className="text-sm text-slate-300">{integration.authType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">Rate Limit</p>
                    <p className="text-sm text-slate-300">{integration.rateLimit}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase mb-1">Pricing</p>
                    <p className="text-sm text-slate-300">{integration.pricing}</p>
                  </div>
                </div>

                {/* Right Column - Action Buttons */}
                <div className="col-span-4 flex flex-col gap-2">
                  <a href={integration.signupUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2">
                      <ExternalLink className="w-4 h-4" />
                      Sign Up
                    </Button>
                  </a>
                  <a href={integration.apiDocUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full border-sapphire-500/50 text-sapphire-300 hover:bg-sapphire-500/10 flex items-center justify-center gap-2">
                      <ExternalLink className="w-4 h-4" />
                      API Docs
                    </Button>
                  </a>
                  <button
                    onClick={() => copyToClipboard(integration.signupUrl, integration.connector)}
                    className="w-full px-3 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 rounded text-sm flex items-center justify-center gap-2 transition"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedUrl === integration.connector ? "Copied!" : "Copy URL"}
                  </button>
                </div>
              </div>

              {/* Connector Name for Reference */}
              <div className="mt-4 pt-4 border-t border-slate-700/50">
                <p className="text-xs text-slate-500">
                  Connector ID: <span className="text-slate-400 font-mono">{integration.connector}</span>
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Integration Instructions */}
        <Card className="bg-slate-800/50 border-emerald-500/20 p-6 mt-12">
          <h2 className="text-lg font-bold text-emerald-400 mb-4">Integration Instructions</h2>
          <div className="space-y-4 text-slate-300">
            <div>
              <h3 className="font-semibold text-emerald-300 mb-2">1. Initial Contact</h3>
              <p className="text-sm">
                Use the signup URLs above to create developer accounts and request API access. For enterprise sources (Reuters, Bloomberg), contact their developer relations team directly.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-emerald-300 mb-2">2. Obtain Credentials</h3>
              <p className="text-sm">
                Collect API keys, OAuth credentials, or access tokens as specified in each service's authentication type. Store these securely in environment variables.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-emerald-300 mb-2">3. Update Connectors</h3>
              <p className="text-sm">
                Replace the mock data implementations in <span className="font-mono text-emerald-400">server/modules/source-connectors.ts</span> with real API calls using the obtained credentials.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-emerald-300 mb-2">4. Test & Deploy</h3>
              <p className="text-sm">
                Test each connector with sample queries, verify rate limits and response times, then deploy to production with proper error handling and fallback strategies.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
