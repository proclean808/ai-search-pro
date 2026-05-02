/**
 * Consensus Engine Module
 * Aggregates evidence and debate outputs into final intelligence briefs
 * Synthesizes findings with strategic implications
 */

import type { ScoredEvidence } from "./evidence-scorer";
import type { DebateRound } from "./debate-orchestrator";

export interface IntelligenceBrief {
  title: string;
  summary: string;
  keyFindings: Finding[];
  strategicImplications: Implication[];
  opportunities: Opportunity[];
  risks: Risk[];
  recommendedActions: Action[];
  confidenceScore: number; // 0-100
  sourceAttribution: SourceAttribution;
  debateSummary: DebateSummary;
}

export interface Finding {
  statement: string;
  confidence: number; // 0-100
  supportingEvidence: string[]; // Evidence IDs
  debateConsensus: number; // 0-100, how much models agree
}

export interface Implication {
  category: "market" | "technology" | "competitive" | "regulatory" | "organizational";
  statement: string;
  timeframe: "immediate" | "short-term" | "medium-term" | "long-term";
  impact: "high" | "medium" | "low";
}

export interface Opportunity {
  title: string;
  description: string;
  timeframe: "immediate" | "short-term" | "medium-term" | "long-term";
  potentialImpact: "transformative" | "significant" | "moderate" | "incremental";
  requiredResources: string[];
}

export interface Risk {
  title: string;
  description: string;
  likelihood: "high" | "medium" | "low";
  impact: "critical" | "high" | "medium" | "low";
  mitigationStrategies: string[];
}

export interface Action {
  priority: "critical" | "high" | "medium" | "low";
  action: string;
  rationale: string;
  timeline: string;
  owner?: string;
}

export interface SourceAttribution {
  totalSources: number;
  sourceBreakdown: Record<string, number>; // source name -> count
  topSources: Array<{ source: string; count: number; avgScore: number }>;
  credibilityDistribution: {
    highCredibility: number; // 80+
    mediumCredibility: number; // 50-79
    lowCredibility: number; // <50
  };
}

export interface DebateSummary {
  consensusScore: number; // 0-100
  modelAgreement: string; // "high" | "moderate" | "low"
  keyDisagreements: string[];
  synthesizedView: string;
}

/**
 * Generates final intelligence brief from evidence and debate
 */
export function generateIntelligenceBrief(
  topic: string,
  evidence: ScoredEvidence[],
  debateRounds: DebateRound[],
): IntelligenceBrief {
  const latestDebate = debateRounds[debateRounds.length - 1];

  // Generate title
  const title = generateTitle(topic, evidence);

  // Generate summary
  const summary = generateSummary(topic, evidence, latestDebate);

  // Extract key findings
  const keyFindings = extractKeyFindings(evidence, latestDebate);

  // Identify strategic implications
  const strategicImplications = identifyImplications(evidence, latestDebate);

  // Identify opportunities
  const opportunities = identifyOpportunities(evidence, latestDebate);

  // Identify risks
  const risks = identifyRisks(evidence, latestDebate);

  // Generate recommended actions
  const recommendedActions = generateActions(opportunities, risks);

  // Calculate overall confidence
  const confidenceScore = calculateBriefConfidence(evidence, latestDebate);

  // Generate source attribution
  const sourceAttribution = generateSourceAttribution(evidence);

  // Generate debate summary
  const debateSummary = generateDebateSummary(latestDebate);

  return {
    title,
    summary,
    keyFindings,
    strategicImplications,
    opportunities,
    risks,
    recommendedActions,
    confidenceScore,
    sourceAttribution,
    debateSummary,
  };
}

/**
 * Generates a compelling title for the brief
 */
function generateTitle(topic: string, evidence: ScoredEvidence[]): string {
  const topEvidence = evidence[0];
  const momentum = evidence.filter((e) => e.factors.momentum > 70).length;

  if (momentum > evidence.length * 0.5) {
    return `${topic}: Emerging Opportunity with Strong Momentum`;
  }

  const risks = evidence.filter((e) => e.factors.momentum < 40).length;
  if (risks > evidence.length * 0.4) {
    return `${topic}: Navigating Headwinds and Challenges`;
  }

  return `${topic}: Multi-Perspective Intelligence Brief`;
}

/**
 * Generates executive summary
 */
function generateSummary(topic: string, evidence: ScoredEvidence[], debate: DebateRound): string {
  const avgScore = evidence.reduce((sum, e) => sum + e.overallScore, 0) / evidence.length;
  const topEvidence = evidence[0];

  return `This intelligence brief analyzes "${topic}" through ${evidence.length} curated signals 
  (average confidence: ${Math.round(avgScore)}%) and multi-model debate. 
  Key signal: "${topEvidence?.title || "N/A"}". 
  Model consensus: ${debate.consensusScore}%. 
  The analysis reveals both significant opportunities and important risks requiring strategic attention.`;
}

/**
 * Extracts key findings from evidence and debate
 */
function extractKeyFindings(evidence: ScoredEvidence[], debate: DebateRound): Finding[] {
  const findings: Finding[] = [];

  // Top evidence becomes findings
  evidence.slice(0, 5).forEach((signal, index) => {
    const debateConsensus = debate.positions
      .filter((p) => p.supportingEvidence.includes(signal.signalId)).length * 20; // 0-100

    findings.push({
      statement: signal.title,
      confidence: signal.overallScore,
      supportingEvidence: [signal.signalId],
      debateConsensus: Math.min(100, debateConsensus),
    });
  });

  // Add synthesized findings from debate
  findings.push({
    statement: debate.synthesis,
    confidence: debate.consensusScore,
    supportingEvidence: evidence.map((e) => e.signalId),
    debateConsensus: debate.consensusScore,
  });

  return findings.slice(0, 8);
}

/**
 * Identifies strategic implications
 */
function identifyImplications(evidence: ScoredEvidence[], debate: DebateRound): Implication[] {
  const implications: Implication[] = [];

  // Market implications
  if (evidence.some((e) => e.source.includes("market") || e.source.includes("venture"))) {
    implications.push({
      category: "market",
      statement: "Market dynamics are shifting with emerging players and new business models",
      timeframe: "short-term",
      impact: "high",
    });
  }

  // Technology implications
  if (evidence.some((e) => e.source.includes("github") || e.source.includes("tech"))) {
    implications.push({
      category: "technology",
      statement: "Technical capabilities are advancing rapidly, enabling new possibilities",
      timeframe: "medium-term",
      impact: "high",
    });
  }

  // Competitive implications
  if (evidence.filter((e) => e.factors.momentum > 70).length > evidence.length * 0.3) {
    implications.push({
      category: "competitive",
      statement: "Competitive landscape is consolidating around new standards and approaches",
      timeframe: "medium-term",
      impact: "medium",
    });
  }

  // Regulatory implications
  if (evidence.some((e) => e.title.toLowerCase().includes("regulation"))) {
    implications.push({
      category: "regulatory",
      statement: "Regulatory environment may evolve, creating both constraints and opportunities",
      timeframe: "long-term",
      impact: "medium",
    });
  }

  return implications;
}

/**
 * Identifies opportunities
 */
function identifyOpportunities(evidence: ScoredEvidence[], debate: DebateRound): Opportunity[] {
  const opportunities: Opportunity[] = [];

  // High-momentum signals suggest opportunities
  const trendingEvidence = evidence.filter((e) => e.factors.momentum > 75);
  if (trendingEvidence.length > 0) {
    opportunities.push({
      title: "First-Mover Advantage",
      description: `${trendingEvidence.length} trending signals indicate emerging market opportunities for early adopters`,
      timeframe: "short-term",
      potentialImpact: "transformative",
      requiredResources: ["capital", "talent", "technology"],
    });
  }

  // High-relevance signals
  const relevantEvidence = evidence.filter((e) => e.factors.relevance > 80);
  if (relevantEvidence.length > 0) {
    opportunities.push({
      title: "Strategic Positioning",
      description: `${relevantEvidence.length} highly relevant signals suggest clear strategic positioning opportunities`,
      timeframe: "medium-term",
      potentialImpact: "significant",
      requiredResources: ["strategy", "partnerships"],
    });
  }

  // Corroborated signals
  const corroboratedEvidence = evidence.filter((e) => e.factors.corroboration > 70);
  if (corroboratedEvidence.length > 0) {
    opportunities.push({
      title: "Validated Market Need",
      description: `${corroboratedEvidence.length} corroborated signals confirm strong market validation`,
      timeframe: "immediate",
      potentialImpact: "significant",
      requiredResources: ["execution", "resources"],
    });
  }

  return opportunities.slice(0, 5);
}

/**
 * Identifies risks
 */
function identifyRisks(evidence: ScoredEvidence[], debate: DebateRound): Risk[] {
  const risks: Risk[] = [];

  // Low-corroboration signals suggest risks
  const uncorroboratedEvidence = evidence.filter((e) => e.factors.corroboration < 30);
  if (uncorroboratedEvidence.length > 0) {
    risks.push({
      title: "Unvalidated Assumptions",
      description: `${uncorroboratedEvidence.length} signals lack corroboration, suggesting unvalidated market assumptions`,
      likelihood: "high",
      impact: "high",
      mitigationStrategies: ["market research", "customer validation", "pilot programs"],
    });
  }

  // Low-recency signals suggest outdated information
  const oldEvidence = evidence.filter((e) => e.factors.recency < 30);
  if (oldEvidence.length > evidence.length * 0.3) {
    risks.push({
      title: "Rapidly Changing Landscape",
      description: `${oldEvidence.length} older signals suggest the landscape is evolving quickly`,
      likelihood: "medium",
      impact: "medium",
      mitigationStrategies: ["continuous monitoring", "agile strategy", "scenario planning"],
    });
  }

  // Model disagreement suggests risks
  if (debate.conflictAreas.length > 0) {
    risks.push({
      title: "Strategic Uncertainty",
      description: `Models disagree on key points: ${debate.conflictAreas.join(", ")}`,
      likelihood: "medium",
      impact: "high",
      mitigationStrategies: ["further research", "expert consultation", "risk hedging"],
    });
  }

  return risks.slice(0, 5);
}

/**
 * Generates recommended actions
 */
function generateActions(opportunities: Opportunity[], risks: Risk[]): Action[] {
  const actions: Action[] = [];

  // High-impact opportunities
  opportunities.slice(0, 2).forEach((opp) => {
    actions.push({
      priority: opp.potentialImpact === "transformative" ? "critical" : "high",
      action: `Pursue: ${opp.title}`,
      rationale: opp.description,
      timeline: opp.timeframe,
    });
  });

  // Critical risks
  risks.filter((r) => r.impact === "critical").forEach((risk) => {
    actions.push({
      priority: "critical",
      action: `Mitigate: ${risk.title}`,
      rationale: risk.description,
      timeline: "immediate",
    });
  });

  // General strategic actions
  actions.push({
    priority: "high",
    action: "Establish monitoring cadence",
    rationale: "Continuously track signals to detect shifts in market dynamics",
    timeline: "immediate",
  });

  actions.push({
    priority: "medium",
    action: "Build strategic partnerships",
    rationale: "Leverage ecosystem to accelerate opportunity capture",
    timeline: "short-term",
  });

  return actions.slice(0, 6);
}

/**
 * Calculates overall confidence score for the brief
 */
function calculateBriefConfidence(evidence: ScoredEvidence[], debate: DebateRound): number {
  const evidenceConfidence = evidence.reduce((sum, e) => sum + e.overallScore, 0) / evidence.length;
  const debateConfidence = debate.consensusScore;

  // Weight evidence slightly higher
  return Math.round(evidenceConfidence * 0.6 + debateConfidence * 0.4);
}

/**
 * Generates source attribution summary
 */
function generateSourceAttribution(evidence: ScoredEvidence[]): SourceAttribution {
  const sourceBreakdown: Record<string, number> = {};
  let highCredibility = 0;
  let mediumCredibility = 0;
  let lowCredibility = 0;

  evidence.forEach((signal) => {
    sourceBreakdown[signal.source] = (sourceBreakdown[signal.source] || 0) + 1;

    if (signal.factors.sourceCredibility >= 80) {
      highCredibility++;
    } else if (signal.factors.sourceCredibility >= 50) {
      mediumCredibility++;
    } else {
      lowCredibility++;
    }
  });

  // Top sources
  const topSources = Object.entries(sourceBreakdown)
    .map(([source, count]) => ({
      source,
      count,
      avgScore:
        evidence.filter((e) => e.source === source).reduce((sum, e) => sum + e.overallScore, 0) /
        count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalSources: evidence.length,
    sourceBreakdown,
    topSources,
    credibilityDistribution: {
      highCredibility,
      mediumCredibility,
      lowCredibility,
    },
  };
}

/**
 * Generates debate summary
 */
function generateDebateSummary(debate: DebateRound): DebateSummary {
  const modelAgreement =
    debate.consensusScore > 75 ? "high" : debate.consensusScore > 50 ? "moderate" : "low";

  return {
    consensusScore: debate.consensusScore,
    modelAgreement,
    keyDisagreements: debate.conflictAreas,
    synthesizedView: debate.synthesis,
  };
}
