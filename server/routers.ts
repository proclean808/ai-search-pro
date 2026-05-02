import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import type { SourceSignal } from "./modules/source-connectors";
import { expandQuery } from "./modules/query-expander";
import { routeQuery, getSourceParameters } from "./modules/source-router";
import { scoreEvidence, calculateRelevance } from "./modules/evidence-scorer";
import { orchestrateDebateRound } from "./modules/debate-orchestrator";
import { generateIntelligenceBrief } from "./modules/consensus-engine";
import { getAllConnectors } from "./modules/source-connectors";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Debate-driven search procedures
  search: router({
    /**
     * Execute a complete search inquiry with debate and intelligence briefing
     */
    executeSearch: protectedProcedure
      .input(z.object({ prompt: z.string() }))
      .mutation(async ({ ctx, input }) => {
        // Step 1: Expand query into structured vectors
        const expandedQuery = expandQuery(input.prompt);

        // Step 2: Route to appropriate sources
        const routingDecision = routeQuery(expandedQuery);

        // Step 3: Fetch signals from all routed sources
        const allSignals = [];
        const connectors = getAllConnectors();

        for (const route of routingDecision.selectedSources) {
          const connector = connectors.find((c) => c.name === route.sourceName);
          if (connector) {
            const params = getSourceParameters(route.sourceName, expandedQuery);
            const signals = await connector.query(
              expandedQuery.vectors.map((v) => v.keyword),
              params.limit || 20
            );
            allSignals.push(...signals);
          }
        }

        // Step 4: Score all evidence deterministically
        const scoredEvidence = allSignals.map((signal) => {
          const relevance = calculateRelevance(
            signal.title,
            signal.content,
            expandedQuery.vectors
          );

          return scoreEvidence(
            signal.id,
            signal.title,
            signal.source,
            signal.url,
            signal.publishedAt ? signal.publishedAt : null,
            signal.author || null,
            relevance,
            signal.trendingScore,
            0 // corroboration count (would be calculated in real system)
          );
        });

        // Sort by score
        const sortedEvidence = scoredEvidence.sort((a, b) => b.overallScore - a.overallScore);

        // Step 5: Orchestrate debate rounds
        const debateRound = await orchestrateDebateRound(1, input.prompt, sortedEvidence.slice(0, 10));

        // Step 6: Generate intelligence brief
        const brief = generateIntelligenceBrief(input.prompt, sortedEvidence.slice(0, 10), [debateRound]);

        return {
          success: true,
          sessionId: `session-${Date.now()}`,
          expandedQuery,
          routingDecision,
          evidence: sortedEvidence.slice(0, 20),
          debateRound,
          brief,
        };
      }),

    /**
     * Get search history for current user
     */
    getHistory: protectedProcedure.query(async () => {
      // Mock implementation - would query database in real system
      return [
        {
          id: "search-1",
          prompt: "AI startup opportunities in 2024",
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          resultCount: 45,
        },
        {
          id: "search-2",
          prompt: "Enterprise AI adoption trends",
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          resultCount: 38,
        },
      ];
    }),

    /**
     * Save search to memory for future reference
     */
    saveToMemory: protectedProcedure
      .input(
        z.object({
          sessionId: z.string(),
          topic: z.string(),
          insights: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return { success: true, memoryId: `memory-${Date.now()}` };
      }),
  }),

  /**
   * Query expansion procedures
   */
  queryExpander: router({
    expand: publicProcedure
      .input(z.object({ prompt: z.string() }))
      .query(({ input }) => {
        const expanded = expandQuery(input.prompt);
        return {
          originalPrompt: expanded.originalPrompt,
          vectors: expanded.vectors,
          themes: expanded.themes,
          intent: expanded.intent,
          timeframe: expanded.timeframe,
          scope: expanded.scope,
        };
      }),
  }),

  /**
   * Source routing procedures
   */
  sourceRouter: router({
    route: publicProcedure
      .input(z.object({ prompt: z.string() }))
      .query(({ input }) => {
        const expanded = expandQuery(input.prompt);
        const routing = routeQuery(expanded);
        return {
          selectedSources: routing.selectedSources,
          reasoning: routing.reasoning,
        };
      }),
  }),

  /**
   * Evidence scoring procedures
   */
  evidenceScorer: router({
    scoreSignal: publicProcedure
      .input(
        z.object({
          signalId: z.string(),
          title: z.string(),
          source: z.string(),
          url: z.string(),
          publishedAt: z.date().optional(),
          author: z.string().optional(),
          relevance: z.number().min(0).max(100),
          trendingScore: z.number().min(0).max(100),
        })
      )
      .query(({ input }) => {
        const scored = scoreEvidence(
          input.signalId,
          input.title,
          input.source,
          input.url,
          input.publishedAt || null,
          input.author || null,
          input.relevance,
          input.trendingScore,
          0
        );
        return scored;
      }),
  }),

  /**
   * Debate orchestration procedures
   */
  debateOrchestrator: router({
    orchestrateDebate: publicProcedure
      .input(
        z.object({
          topic: z.string(),
          evidenceIds: z.array(z.string()),
        })
      )
      .mutation(async ({ input }) => {
        // Mock evidence for debate
        const mockEvidence = input.evidenceIds.map((id, index) => ({
          signalId: id,
          title: `Evidence ${index + 1}`,
          source: "mock-source",
          url: "https://example.com",
          factors: {
            sourceCredibility: 75 + Math.random() * 20,
            recency: 60 + Math.random() * 40,
            relevance: 70 + Math.random() * 30,
            momentum: 50 + Math.random() * 50,
            corroboration: 40 + Math.random() * 60,
            authorityLevel: 65 + Math.random() * 35,
          },
          overallScore: 65 + Math.random() * 35,
          scoreBreakdown: {},
          reasoning: "Mock evidence",
        }));

        const debate = await orchestrateDebateRound(1, input.topic, mockEvidence);
        return debate;
      }),
  }),

  /**
   * Consensus and briefing procedures
   */
  consensus: router({
    generateBrief: publicProcedure
      .input(
        z.object({
          topic: z.string(),
          evidenceCount: z.number().optional(),
        })
      )
      .query(({ input }) => {
        // Mock brief generation
        return {
          title: `${input.topic}: Multi-Perspective Intelligence Brief`,
          summary: `This brief analyzes "${input.topic}" through multiple data sources and debate models.`,
          keyFindings: [
            { statement: "Market momentum is strong", confidence: 85 },
            { statement: "Regulatory landscape is evolving", confidence: 72 },
            { statement: "Competitive intensity is increasing", confidence: 78 },
          ],
          confidenceScore: 78,
          sourceCount: input.evidenceCount || 20,
        };
      }),
  }),

  /**
   * Signal feed procedures
   */
  signals: router({
    getFeed: publicProcedure
      .input(
        z.object({
          source: z.string().optional(),
          limit: z.number().min(1).max(100).default(20),
        })
      )
      .query(async ({ input }) => {
        const connectors = getAllConnectors();
        const targetConnector = input.source
          ? connectors.find((c) => c.name === input.source)
          : connectors[0];

        if (!targetConnector) {
          return { signals: [], source: input.source };
        }

        const signals = await targetConnector.query(["ai", "startup", "technology"], input.limit);
        return { signals, source: targetConnector.name };
      }),
  }),

  /**
   * Search memory procedures
   */
  memory: router({
    getSearchMemory: protectedProcedure.query(async ({ ctx }) => {
      return {
        recentSearches: [
          { topic: "AI opportunities", searches: 5, lastAccessed: new Date() },
          { topic: "Startup trends", searches: 3, lastAccessed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        ],
        patterns: ["AI/ML focus", "Early-stage companies", "Market analysis"],
        insights: "User frequently searches for emerging AI opportunities and startup ecosystems",
      };
    }),

    saveMemory: protectedProcedure
      .input(
        z.object({
          topic: z.string(),
          keyTerms: z.array(z.string()),
          insights: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return { success: true, memoryId: `mem-${Date.now()}` };
      }),
  }),

  /**
   * Opportunity mapping procedures
   */
  opportunities: router({
    mapOpportunities: publicProcedure
      .input(
        z.object({
          briefId: z.string().optional(),
        })
      )
      .query(({ input }) => {
        return {
          opportunities: [
            {
              title: "First-Mover Advantage",
              description: "Emerging market signals indicate early adoption opportunities",
              timeframe: "short-term",
              impact: "transformative",
            },
            {
              title: "Strategic Partnerships",
              description: "Multiple signals suggest partnership opportunities",
              timeframe: "medium-term",
              impact: "significant",
            },
          ],
          risks: [
            {
              title: "Market Uncertainty",
              description: "Some signals show conflicting trends",
              likelihood: "medium",
              impact: "high",
            },
          ],
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
