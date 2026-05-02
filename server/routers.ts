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
     * Get search history for current user.
     * No persistence backend is wired in this build; fail closed so callers
     * cannot mistake fabricated history for real user state.
     */
    getHistory: protectedProcedure.query(async (): Promise<Array<{ id: string; prompt: string; timestamp: Date; resultCount: number }>> => {
      throw new Error("SOURCE_UNVERIFIED: search history persistence is not wired (no DB-backed query implemented).");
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
      .mutation(async () => {
        throw new Error("SOURCE_UNVERIFIED: search-to-memory persistence is not wired in this build.");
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
      .mutation(async (_opts) => {
        throw new Error("SOURCE_UNVERIFIED: standalone debate orchestration requires real scored evidence; lookup of evidenceIds against a persistence layer is not wired.");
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
      .query(({ input: _input }) => {
        throw new Error("SOURCE_UNVERIFIED: standalone brief generation requires real evidence and debate inputs; not wired to a persisted analysis. Use search.executeSearch which derives the brief from live signals.");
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
    getSearchMemory: protectedProcedure.query(async (): Promise<{ recentSearches: Array<{ topic: string; searches: number; lastAccessed: Date }>; patterns: string[]; insights: string }> => {
      throw new Error("SOURCE_UNVERIFIED: search memory has no persistence layer wired in this build.");
    }),

    saveMemory: protectedProcedure
      .input(
        z.object({
          topic: z.string(),
          keyTerms: z.array(z.string()),
          insights: z.string().optional(),
        })
      )
      .mutation(async () => {
        throw new Error("SOURCE_UNVERIFIED: search memory persistence is not wired (no DB-backed write implemented).");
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
      .query(({ input: _input }): {
        opportunities: Array<{ title: string; description: string; timeframe: string; impact: string }>;
        risks: Array<{ title: string; description: string; likelihood: string; impact: string }>;
      } => {
        throw new Error("SOURCE_UNVERIFIED: opportunity mapping requires a real intelligence brief; not wired to a persisted briefId lookup.");
      }),
  }),
});

export type AppRouter = typeof appRouter;
