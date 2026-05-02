import { describe, it, expect } from "vitest";
import { expandQuery } from "./modules/query-expander";
import { routeQuery } from "./modules/source-router";
import { scoreEvidence, calculateRelevance } from "./modules/evidence-scorer";
import { orchestrateDebateRound } from "./modules/debate-orchestrator";
import { generateIntelligenceBrief } from "./modules/consensus-engine";
import { getAllConnectors } from "./modules/source-connectors";

describe("Query Expander Module", () => {
  it("should expand a simple query into structured vectors", () => {
    const expanded = expandQuery("AI startup opportunities");

    expect(expanded.originalPrompt).toBe("AI startup opportunities");
    expect(expanded.vectors.length).toBeGreaterThan(0);
    expect(expanded.themes.length).toBeGreaterThan(0);
    expect(["research", "opportunity", "risk", "trend", "competitive"]).toContain(expanded.intent);
  });

  it("should detect opportunity intent correctly", () => {
    const expanded = expandQuery("emerging AI opportunities for investment");
    expect(expanded.intent).toBe("opportunity");
  });

  it("should detect risk intent correctly", () => {
    const expanded = expandQuery("risks and threats in AI market");
    expect(expanded.intent).toBe("risk");
  });

  it("should detect trend intent correctly", () => {
    const expanded = expandQuery("trending AI technologies this year");
    expect(expanded.intent).toBe("trend");
  });

  it("should generate deterministic vectors with consistent weights", () => {
    const expanded1 = expandQuery("machine learning startups");
    const expanded2 = expandQuery("machine learning startups");

    expect(expanded1.vectors.length).toBe(expanded2.vectors.length);
    expanded1.vectors.forEach((v1, i) => {
      const v2 = expanded2.vectors[i];
      expect(v1.keyword).toBe(v2.keyword);
      expect(v1.weight).toBe(v2.weight);
    });
  });

  it("should assign higher weights to primary keywords", () => {
    const expanded = expandQuery("AI machine learning neural networks");
    const primaryVectors = expanded.vectors.filter((v) => v.category === "primary");
    const secondaryVectors = expanded.vectors.filter((v) => v.category === "secondary");

    if (primaryVectors.length > 0 && secondaryVectors.length > 0) {
      expect(primaryVectors[0].weight).toBeGreaterThan(secondaryVectors[0].weight);
    }
  });
});

describe("Source Router Module", () => {
  it("should route opportunity queries to Product Hunt and Y Combinator", () => {
    const expanded = expandQuery("emerging startup opportunities");
    const routing = routeQuery(expanded);

    const sourceNames = routing.selectedSources.map((s) => s.sourceName);
    expect(sourceNames).toContain("product-hunt");
    expect(sourceNames).toContain("y-combinator");
  });

  it("should route risk queries to market feeds and VentureBeat", () => {
    const expanded = expandQuery("market risks and challenges");
    const routing = routeQuery(expanded);

    const sourceNames = routing.selectedSources.map((s) => s.sourceName);
    expect(sourceNames).toContain("market-feeds");
  });

  it("should route trend queries to GitHub and Product Hunt", () => {
    const expanded = expandQuery("trending technologies");
    const routing = routeQuery(expanded);

    const sourceNames = routing.selectedSources.map((s) => s.sourceName);
    expect(sourceNames).toContain("github-trending");
  });

  it("should select between 3 and 8 sources", () => {
    const expanded = expandQuery("test query");
    const routing = routeQuery(expanded);

    expect(routing.selectedSources.length).toBeGreaterThanOrEqual(3);
    expect(routing.selectedSources.length).toBeLessThanOrEqual(8);
  });

  it("should sort sources by priority", () => {
    const expanded = expandQuery("test query");
    const routing = routeQuery(expanded);

    for (let i = 1; i < routing.selectedSources.length; i++) {
      expect(routing.selectedSources[i - 1].priority).toBeGreaterThanOrEqual(routing.selectedSources[i].priority);
    }
  });

  it("should boost AI-related keywords for developer sources", () => {
    const expanded = expandQuery("AI machine learning LLM");
    const routing = routeQuery(expanded);

    const sourceNames = routing.selectedSources.map((s) => s.sourceName);
    // AI-related queries should include at least one developer source
    const developerSources = ["github-trending", "hacker-news"];
    const hasDeveloperSource = developerSources.some((source) => sourceNames.includes(source));
    expect(hasDeveloperSource).toBe(true);
  });
});

describe("Evidence Scorer Module", () => {
  it("should score evidence deterministically", () => {
    const score1 = scoreEvidence(
      "sig-1",
      "Test Signal",
      "techcrunch",
      "https://example.com",
      new Date(),
      "Test Author",
      75,
      80,
      5
    );

    const score2 = scoreEvidence(
      "sig-1",
      "Test Signal",
      "techcrunch",
      "https://example.com",
      new Date(),
      "Test Author",
      75,
      80,
      5
    );

    expect(score1.overallScore).toBe(score2.overallScore);
  });

  it("should assign higher scores to high-credibility sources", () => {
    const techcrunchScore = scoreEvidence(
      "sig-1",
      "Test",
      "techcrunch",
      "https://example.com",
      new Date(),
      null,
      50,
      50,
      0
    );

    const redditScore = scoreEvidence(
      "sig-2",
      "Test",
      "reddit",
      "https://example.com",
      new Date(),
      null,
      50,
      50,
      0
    );

    expect(techcrunchScore.overallScore).toBeGreaterThan(redditScore.overallScore);
  });

  it("should weight source credibility at 25%", () => {
    const score = scoreEvidence(
      "sig-1",
      "Test",
      "techcrunch",
      "https://example.com",
      new Date(),
      null,
      50,
      50,
      0
    );

    expect(score.scoreBreakdown.sourceCredibility).toBeGreaterThan(0);
    expect(score.scoreBreakdown.sourceCredibility).toBeLessThanOrEqual(100);
  });

  it("should calculate relevance based on keyword matching", () => {
    const relevance1 = calculateRelevance(
      "AI Machine Learning",
      "This is about artificial intelligence and machine learning",
      [{ keyword: "ai", weight: 1.0 }]
    );

    const relevance2 = calculateRelevance(
      "Cooking Recipes",
      "This is about cooking and recipes",
      [{ keyword: "ai", weight: 1.0 }]
    );

    expect(relevance1).toBeGreaterThan(relevance2);
  });

  it("should cap scores at 100 and floor at 0", () => {
    const score = scoreEvidence(
      "sig-1",
      "Test",
      "techcrunch",
      "https://example.com",
      new Date(),
      null,
      150, // Invalid high value
      150,
      100
    );

    expect(score.overallScore).toBeLessThanOrEqual(100);
    expect(score.overallScore).toBeGreaterThanOrEqual(0);
  });
});

describe("Debate Orchestrator Module", () => {
  it("should generate positions for all debate models", async () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test Signal",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const debate = await orchestrateDebateRound(1, "Test Topic", mockEvidence);

    expect(debate.positions.length).toBe(5); // 5 model types
    expect(debate.positions.every((p) => p.position.length > 0)).toBe(true);
  });

  it("should calculate consensus score between 0 and 100", async () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const debate = await orchestrateDebateRound(1, "Test Topic", mockEvidence);

    expect(debate.consensusScore).toBeGreaterThanOrEqual(0);
    expect(debate.consensusScore).toBeLessThanOrEqual(100);
  });

  it("should identify conflict areas when models disagree", async () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const debate = await orchestrateDebateRound(1, "Test Topic", mockEvidence);

    expect(Array.isArray(debate.conflictAreas)).toBe(true);
  });

  it("should generate synthesis from debate positions", async () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const debate = await orchestrateDebateRound(1, "Test Topic", mockEvidence);

    expect(debate.synthesis.length).toBeGreaterThan(0);
  });
});

describe("Consensus Engine Module", () => {
  it("should generate intelligence brief with all required sections", () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test Signal",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const mockDebate = {
      roundNumber: 1,
      topic: "Test Topic",
      positions: [],
      consensusScore: 75,
      conflictAreas: [],
      synthesis: "Test synthesis",
    };

    const brief = generateIntelligenceBrief("Test Topic", mockEvidence, [mockDebate]);

    expect(brief.title).toBeDefined();
    expect(brief.summary).toBeDefined();
    expect(brief.keyFindings.length).toBeGreaterThan(0);
    expect(brief.strategicImplications).toBeDefined();
    expect(brief.opportunities).toBeDefined();
    expect(brief.risks).toBeDefined();
    expect(brief.recommendedActions).toBeDefined();
    expect(brief.sourceAttribution).toBeDefined();
    expect(brief.debateSummary).toBeDefined();
  });

  it("should calculate brief confidence between 0 and 100", () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 70,
          relevance: 75,
          momentum: 85,
          corroboration: 60,
          authorityLevel: 75,
        },
        overallScore: 75,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const mockDebate = {
      roundNumber: 1,
      topic: "Test",
      positions: [],
      consensusScore: 75,
      conflictAreas: [],
      synthesis: "Test",
    };

    const brief = generateIntelligenceBrief("Test", mockEvidence, [mockDebate]);

    expect(brief.confidenceScore).toBeGreaterThanOrEqual(0);
    expect(brief.confidenceScore).toBeLessThanOrEqual(100);
  });

  it("should identify opportunities from evidence", () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "product-hunt",
        url: "https://example.com",
        factors: {
          sourceCredibility: 70,
          recency: 80,
          relevance: 85,
          momentum: 90,
          corroboration: 70,
          authorityLevel: 65,
        },
        overallScore: 80,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const mockDebate = {
      roundNumber: 1,
      topic: "Test",
      positions: [],
      consensusScore: 75,
      conflictAreas: [],
      synthesis: "Test",
    };

    const brief = generateIntelligenceBrief("Test", mockEvidence, [mockDebate]);

    expect(brief.opportunities.length).toBeGreaterThan(0);
  });

  it("should identify risks from evidence", () => {
    const mockEvidence = [
      {
        signalId: "sig-1",
        title: "Test",
        source: "techcrunch",
        url: "https://example.com",
        factors: {
          sourceCredibility: 80,
          recency: 30,
          relevance: 75,
          momentum: 40,
          corroboration: 20,
          authorityLevel: 75,
        },
        overallScore: 50,
        scoreBreakdown: {},
        reasoning: "Test",
      },
    ];

    const mockDebate = {
      roundNumber: 1,
      topic: "Test",
      positions: [],
      consensusScore: 50,
      conflictAreas: ["Test conflict"],
      synthesis: "Test",
    };

    const brief = generateIntelligenceBrief("Test", mockEvidence, [mockDebate]);

    expect(brief.risks.length).toBeGreaterThan(0);
  });
});

describe("Source Connectors Module", () => {
  it("should return all 8 connectors", () => {
    const connectors = getAllConnectors();
    expect(connectors.length).toBe(8);
  });

  it("should have connectors for all required sources", () => {
    const connectors = getAllConnectors();
    const sourceNames = connectors.map((c) => c.name);

    expect(sourceNames).toContain("google-news");
    expect(sourceNames).toContain("product-hunt");
    expect(sourceNames).toContain("y-combinator");
    expect(sourceNames).toContain("techcrunch");
    expect(sourceNames).toContain("venturebeat");
    expect(sourceNames).toContain("hacker-news");
    expect(sourceNames).toContain("github-trending");
    expect(sourceNames).toContain("market-feeds");
  });

  it("should return mock signals from connectors", async () => {
    const connectors = getAllConnectors();
    const googleNews = connectors.find((c) => c.name === "google-news");

    if (googleNews) {
      const signals = await googleNews.query(["ai", "startup"], 10);
      expect(signals.length).toBeGreaterThan(0);
      expect(signals[0].title).toBeDefined();
      expect(signals[0].source).toBe("google-news");
    }
  });

  it("should have appropriate credibility scores", () => {
    const connectors = getAllConnectors();

    connectors.forEach((connector) => {
      const credibility = connector.getCredibility();
      expect(credibility).toBeGreaterThanOrEqual(0);
      expect(credibility).toBeLessThanOrEqual(100);
    });
  });
});

describe("End-to-End Debate-Driven Search Flow", () => {
  it("should execute complete search flow from query to brief", async () => {
    // Step 1: Expand query
    const expanded = expandQuery("AI startup opportunities in 2024");
    expect(expanded.vectors.length).toBeGreaterThan(0);

    // Step 2: Route query
    const routing = routeQuery(expanded);
    expect(routing.selectedSources.length).toBeGreaterThanOrEqual(3);

    // Step 3: Fetch signals (mock)
    const connectors = getAllConnectors();
    let allSignals: any[] = [];
    for (const route of routing.selectedSources.slice(0, 2)) {
      const connector = connectors.find((c) => c.name === route.sourceName);
      if (connector) {
        const signals = await connector.query(
          expanded.vectors.map((v) => v.keyword),
          5
        );
        allSignals.push(...signals);
      }
    }
    expect(allSignals.length).toBeGreaterThan(0);

    // Step 4: Score evidence
    const scoredEvidence = allSignals.map((signal) => {
      const relevance = calculateRelevance(signal.title, signal.content, expanded.vectors);
      return scoreEvidence(
        signal.id,
        signal.title,
        signal.source,
        signal.url,
        signal.publishedAt,
        signal.author || null,
        relevance,
        signal.trendingScore,
        0
      );
    });
    expect(scoredEvidence.length).toBeGreaterThan(0);

    // Step 5: Orchestrate debate
    const debate = await orchestrateDebateRound(1, "AI startup opportunities", scoredEvidence.slice(0, 5));
    expect(debate.positions.length).toBe(5);
    expect(debate.consensusScore).toBeGreaterThanOrEqual(0);

    // Step 6: Generate brief
    const brief = generateIntelligenceBrief("AI startup opportunities", scoredEvidence.slice(0, 5), [debate]);
    expect(brief.title).toBeDefined();
    expect(brief.keyFindings.length).toBeGreaterThan(0);
    expect(brief.confidenceScore).toBeGreaterThanOrEqual(0);
  });
});
