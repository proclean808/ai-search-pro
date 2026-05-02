import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Zap, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchPrompt, setSearchPrompt] = useState("");
  const [activeTab, setActiveTab] = useState("search");
  const [selectedSearch, setSelectedSearch] = useState<string | null>(null);

  // tRPC queries
  const executeSearch = trpc.search.executeSearch.useMutation();
  const searchHistory = trpc.search.getHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const signals = trpc.signals.getFeed.useQuery({ limit: 15 });
  const searchMemory = trpc.memory.getSearchMemory.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const opportunities = trpc.opportunities.mapOpportunities.useQuery({});

  const handleSearch = async () => {
    if (!searchPrompt.trim()) return;
    await executeSearch.mutateAsync({ prompt: searchPrompt });
  };

  const currentResult = executeSearch.data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-emerald-500/20 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-sapphire-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-emerald-400">Debate Intelligence</h1>
              <p className="text-xs text-slate-400">Multi-model search & analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="/integrations" className="text-sm text-slate-400 hover:text-emerald-400 transition">
              API Integrations
            </a>
            {user && <span className="text-sm text-slate-400">{user.name}</span>}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 border border-emerald-500/20">
            <TabsTrigger value="search" className="data-[state=active]:bg-emerald-500/20">
              Search Console
            </TabsTrigger>
            <TabsTrigger value="debate" className="data-[state=active]:bg-emerald-500/20">
              Debate Arena
            </TabsTrigger>
            <TabsTrigger value="signals" className="data-[state=active]:bg-emerald-500/20">
              Signal Feed
            </TabsTrigger>
            <TabsTrigger value="memory" className="data-[state=active]:bg-emerald-500/20">
              Search Memory
            </TabsTrigger>
            <TabsTrigger value="opportunities" className="data-[state=active]:bg-emerald-500/20">
              Opportunity Map
            </TabsTrigger>
          </TabsList>

          {/* Search Console Tab */}
          <TabsContent value="search" className="space-y-6 mt-6">
            {/* Search Input */}
            <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-emerald-400">Search Inquiry</h2>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter your search prompt (e.g., 'AI startup opportunities in 2024')"
                    value={searchPrompt}
                    onChange={(e) => setSearchPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                  />
                  <Button
                    onClick={handleSearch}
                    disabled={executeSearch.isPending || !searchPrompt.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {executeSearch.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                {executeSearch.error && (
                  <div className="mt-2 p-3 rounded border border-red-500/40 bg-red-500/10 text-sm text-red-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Search failed</p>
                      <p className="text-red-200/80">{executeSearch.error.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Results */}
            {currentResult && (
              <div className="space-y-6">
                {/* Expanded Query */}
                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4">Query Expansion</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-400">Intent</p>
                      <Badge className="bg-sapphire-500/20 text-sapphire-300 border-sapphire-500/50">
                        {currentResult.expandedQuery.intent}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Timeframe</p>
                      <Badge className="bg-sapphire-500/20 text-sapphire-300 border-sapphire-500/50">
                        {currentResult.expandedQuery.timeframe}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Scope</p>
                      <Badge className="bg-sapphire-500/20 text-sapphire-300 border-sapphire-500/50">
                        {currentResult.expandedQuery.scope}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Vectors</p>
                      <p className="text-sm text-emerald-300">{currentResult.expandedQuery.vectors.length} search vectors</p>
                    </div>
                  </div>
                </Card>

                {/* Source Routing */}
                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4">Source Routing</h3>
                  <div className="space-y-2">
                    {currentResult.routingDecision.selectedSources.map((source) => (
                      <div key={source.sourceName} className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
                        <span className="text-sm text-slate-300">{source.sourceName}</span>
                        <span className="text-xs text-emerald-400 font-semibold">Priority: {source.priority}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Evidence Signals */}
                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4">
                    Top Evidence ({currentResult.evidence.length} signals)
                  </h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {currentResult.evidence.slice(0, 10).map((signal) => (
                      <div key={signal.signalId} className="p-3 bg-slate-700/30 rounded border border-slate-600/50 hover:border-emerald-500/50 transition">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-emerald-300">{signal.title}</p>
                            <p className="text-xs text-slate-400 mt-1">{signal.source}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-emerald-400">{signal.overallScore}</p>
                            <p className="text-xs text-slate-400">confidence</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* Search History */}
            {!currentResult && searchHistory.data && (
              <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4">Recent Searches</h3>
                <div className="space-y-2">
                  {searchHistory.data.map((search) => (
                    <button
                      key={search.id}
                      onClick={() => setSearchPrompt(search.prompt)}
                      className="w-full text-left p-3 bg-slate-700/30 rounded hover:bg-slate-700/50 transition"
                    >
                      <p className="text-sm text-emerald-300">{search.prompt}</p>
                      <p className="text-xs text-slate-400 mt-1">{search.resultCount} signals</p>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Debate Arena Tab */}
          <TabsContent value="debate" className="space-y-6 mt-6">
            {currentResult?.debateRound && (
              <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4">Multi-Model Debate</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-700/30 rounded">
                      <p className="text-sm text-slate-400">Consensus Score</p>
                      <p className="text-3xl font-bold text-emerald-400">{currentResult.debateRound.consensusScore}%</p>
                    </div>
                    <div className="p-4 bg-slate-700/30 rounded">
                      <p className="text-sm text-slate-400">Model Positions</p>
                      <p className="text-3xl font-bold text-sapphire-400">{currentResult.debateRound.positions.length}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {currentResult.debateRound.positions.map((position) => (
                      <div key={position.modelName} className="p-4 bg-slate-700/30 rounded border border-slate-600/50">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-emerald-300">{position.modelName}</h4>
                          <Badge className="bg-sapphire-500/20 text-sapphire-300">{position.confidence}% confident</Badge>
                        </div>
                        <p className="text-sm text-slate-300">{position.position}</p>
                      </div>
                    ))}
                  </div>

                  {currentResult.debateRound.conflictAreas.length > 0 && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded">
                      <h4 className="font-semibold text-red-400 mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Areas of Disagreement
                      </h4>
                      <ul className="text-sm text-slate-300 space-y-1">
                        {currentResult.debateRound.conflictAreas.map((area, i) => (
                          <li key={i}>• {area}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Signal Feed Tab */}
          <TabsContent value="signals" className="space-y-6 mt-6">
            {signals.data && (
              <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4">Latest Signals</h3>
                <div className="space-y-3">
                  {signals.data.signals.slice(0, 12).map((signal) => (
                    <div key={signal.id} className="p-3 bg-slate-700/30 rounded border border-slate-600/50 hover:border-emerald-500/50 transition">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-emerald-300">{signal.title}</p>
                          <p className="text-xs text-slate-400 mt-1">{signal.source}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                          <span className="text-sm font-semibold text-emerald-400">{signal.trendingScore}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Search Memory Tab */}
          <TabsContent value="memory" className="space-y-6 mt-6">
            {searchMemory.data && (
              <div className="space-y-4">
                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4">Search Patterns</h3>
                  <div className="space-y-2">
                    {searchMemory.data.patterns.map((pattern, i) => (
                      <Badge key={i} className="bg-sapphire-500/20 text-sapphire-300 border-sapphire-500/50">
                        {pattern}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4">Recent Topics</h3>
                  <div className="space-y-2">
                    {searchMemory.data.recentSearches.map((search, i) => (
                      <div key={i} className="p-2 bg-slate-700/30 rounded">
                        <p className="text-sm text-emerald-300">{search.topic}</p>
                        <p className="text-xs text-slate-400">{search.searches} searches</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Opportunity Map Tab */}
          <TabsContent value="opportunities" className="space-y-6 mt-6">
            {opportunities.data && (
              <div className="space-y-4">
                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Opportunities
                  </h3>
                  <div className="space-y-3">
                    {opportunities.data.opportunities.map((opp, i) => (
                      <div key={i} className="p-4 bg-slate-700/30 rounded border border-emerald-500/20">
                        <h4 className="font-semibold text-emerald-300">{opp.title}</h4>
                        <p className="text-sm text-slate-300 mt-2">{opp.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge className="bg-emerald-500/20 text-emerald-300">{opp.timeframe}</Badge>
                          <Badge className="bg-sapphire-500/20 text-sapphire-300">{opp.impact}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="bg-slate-800/50 border-emerald-500/20 p-6">
                  <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Risks
                  </h3>
                  <div className="space-y-3">
                    {opportunities.data.risks.map((risk, i) => (
                      <div key={i} className="p-4 bg-slate-700/30 rounded border border-red-500/20">
                        <h4 className="font-semibold text-red-300">{risk.title}</h4>
                        <p className="text-sm text-slate-300 mt-2">{risk.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge className="bg-red-500/20 text-red-300">{risk.likelihood}</Badge>
                          <Badge className="bg-orange-500/20 text-orange-300">{risk.impact}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
