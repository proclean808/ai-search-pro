/**
 * Debate Orchestrator Module
 * Coordinates multi-model debate on evidence and findings
 * Manages debate rounds, model positions, and conflict resolution
 */

import type { ScoredEvidence } from "./evidence-scorer";

export interface ModelPosition {
  modelName: string;
  modelType: "analyst" | "skeptic" | "optimist" | "pragmatist" | "visionary";
  position: string; // The model's stance/interpretation
  confidence: number; // 0-100
  reasoning: string;
  supportingEvidence: string[]; // IDs of evidence supporting this position
  challenges: string[]; // Challenges to this position
}

export interface DebateRound {
  roundNumber: number;
  topic: string;
  positions: ModelPosition[];
  consensusScore: number; // 0-100, how much models agree
  conflictAreas: string[]; // Areas of disagreement
  synthesis: string; // Synthesized perspective
}

export interface DebateContext {
  topic: string;
  evidence: ScoredEvidence[];
  debateModels: Array<{
    name: string;
    type: "analyst" | "skeptic" | "optimist" | "pragmatist" | "visionary";
    systemPrompt: string;
  }>;
}

/**
 * Default debate models with deterministic system prompts
 */
const DEFAULT_DEBATE_MODELS = [
  {
    name: "Analyst",
    type: "analyst" as const,
    systemPrompt: `You are a data-driven analyst. Focus on evidence quality, statistical significance, and logical consistency. 
    Evaluate claims based on corroborating evidence. Be precise and quantitative. Identify data gaps.`,
  },
  {
    name: "Skeptic",
    type: "skeptic" as const,
    systemPrompt: `You are a critical skeptic. Question assumptions, look for logical fallacies, and identify weaknesses in arguments.
    Play devil's advocate. Point out what's missing or unproven. Be constructively critical.`,
  },
  {
    name: "Optimist",
    type: "optimist" as const,
    systemPrompt: `You are an optimistic visionary. See potential and opportunity in emerging signals.
    Focus on upside scenarios and transformative possibilities. Identify catalysts for positive change.`,
  },
  {
    name: "Pragmatist",
    type: "pragmatist" as const,
    systemPrompt: `You are a pragmatic realist. Focus on practical implications and execution feasibility.
    Consider resource constraints, market dynamics, and real-world implementation challenges.`,
  },
  {
    name: "Visionary",
    type: "visionary" as const,
    systemPrompt: `You are a visionary thinker. Connect dots across domains, identify paradigm shifts.
    Think about long-term implications and systemic changes. Embrace bold thinking.`,
  },
];

/**
 * Orchestrates a debate round on a topic with given evidence
 */
export async function orchestrateDebateRound(
  roundNumber: number,
  topic: string,
  evidence: ScoredEvidence[],
  debateModels?: typeof DEFAULT_DEBATE_MODELS,
): Promise<DebateRound> {
  const models = debateModels || DEFAULT_DEBATE_MODELS;
  const positions: ModelPosition[] = [];

  // Generate positions for each model deterministically
  for (const model of models) {
    const position = generateModelPosition(model, topic, evidence);
    positions.push(position);
  }

  // Calculate consensus score
  const consensusScore = calculateConsensusScore(positions);

  // Identify conflict areas
  const conflictAreas = identifyConflictAreas(positions);

  // Generate synthesis
  const synthesis = generateSynthesis(positions, consensusScore);

  return {
    roundNumber,
    topic,
    positions,
    consensusScore,
    conflictAreas,
    synthesis,
  };
}

/**
 * Generates a model position deterministically based on evidence
 */
function generateModelPosition(
  model: (typeof DEFAULT_DEBATE_MODELS)[0],
  topic: string,
  evidence: ScoredEvidence[],
): ModelPosition {
  // Sort evidence by score
  const sortedEvidence = [...evidence].sort((a, b) => b.overallScore - a.overallScore);

  // Select top evidence for this model based on type
  const relevantEvidence = selectRelevantEvidence(model.type, sortedEvidence);

  // Generate position based on model type and evidence
  const position = generatePositionText(model.type, topic, relevantEvidence);

  // Calculate confidence based on evidence quality and consensus
  const confidence = calculateConfidence(model.type, relevantEvidence);

  // Generate reasoning
  const reasoning = generateReasoning(model.type, relevantEvidence, position);

  return {
    modelName: model.name,
    modelType: model.type,
    position,
    confidence,
    reasoning,
    supportingEvidence: relevantEvidence.map((e) => e.signalId),
    challenges: identifyModelChallenges(model.type, relevantEvidence),
  };
}

/**
 * Selects evidence relevant to a model's perspective
 */
function selectRelevantEvidence(
  modelType: string,
  evidence: ScoredEvidence[],
): ScoredEvidence[] {
  const selected: ScoredEvidence[] = [];

  switch (modelType) {
    case "analyst":
      // Analyst prefers high-credibility, well-corroborated evidence
      selected.push(
        ...evidence
          .filter((e) => e.factors.sourceCredibility >= 75 && e.factors.corroboration >= 50)
          .slice(0, 5)
      );
      break;

    case "skeptic":
      // Skeptic looks for contradictions and weak points
      selected.push(
        ...evidence
          .filter((e) => e.overallScore < 70 || e.factors.corroboration < 30)
          .slice(0, 5)
      );
      break;

    case "optimist":
      // Optimist focuses on high-momentum, trending signals
      selected.push(
        ...evidence
          .filter((e) => e.factors.momentum >= 70)
          .slice(0, 5)
      );
      break;

    case "pragmatist":
      // Pragmatist looks at recent, actionable evidence
      selected.push(
        ...evidence
          .filter((e) => e.factors.recency >= 70)
          .slice(0, 5)
      );
      break;

    case "visionary":
      // Visionary looks at emerging, high-relevance signals
      selected.push(
        ...evidence
          .filter((e) => e.factors.relevance >= 80)
          .slice(0, 5)
      );
      break;

    default:
      selected.push(...evidence.slice(0, 5));
  }

  return selected.length > 0 ? selected : evidence.slice(0, 3);
}

/**
 * Generates position text based on model type and evidence
 */
function generatePositionText(modelType: string, topic: string, evidence: ScoredEvidence[]): string {
  const topEvidence = evidence[0];
  const avgScore = evidence.reduce((sum, e) => sum + e.overallScore, 0) / evidence.length;

  switch (modelType) {
    case "analyst":
      return `Based on ${evidence.length} high-credibility sources (avg score: ${Math.round(avgScore)}%), 
      the evidence suggests a data-driven approach to "${topic}". Key signal: ${topEvidence?.title || "N/A"}`;

    case "skeptic":
      return `While there are signals about "${topic}", critical examination reveals gaps. 
      ${evidence.length} sources show mixed signals (avg score: ${Math.round(avgScore)}%). 
      Key concern: insufficient corroboration.`;

    case "optimist":
      return `The momentum around "${topic}" is compelling. ${evidence.length} trending signals 
      (avg score: ${Math.round(avgScore)}%) indicate significant opportunity. 
      Leading indicator: ${topEvidence?.title || "N/A"}`;

    case "pragmatist":
      return `From a practical standpoint, "${topic}" shows ${evidence.length} actionable signals 
      (avg score: ${Math.round(avgScore)}%). Implementation focus: ${topEvidence?.title || "N/A"}`;

    case "visionary":
      return `"${topic}" represents a potential paradigm shift. ${evidence.length} emerging signals 
      (avg score: ${Math.round(avgScore)}%) suggest transformative implications. 
      Catalyst: ${topEvidence?.title || "N/A"}`;

    default:
      return `Analysis of "${topic}" based on ${evidence.length} sources (avg score: ${Math.round(avgScore)}%).`;
  }
}

/**
 * Calculates model confidence based on evidence quality
 */
function calculateConfidence(modelType: string, evidence: ScoredEvidence[]): number {
  if (evidence.length === 0) return 20;

  const avgScore = evidence.reduce((sum, e) => sum + e.overallScore, 0) / evidence.length;
  const avgCorroboration = evidence.reduce((sum, e) => sum + e.factors.corroboration, 0) / evidence.length;

  let confidence = avgScore * 0.7 + avgCorroboration * 0.3;

  // Adjust by model type
  if (modelType === "analyst") {
    confidence += 10; // Analysts more confident with data
  } else if (modelType === "skeptic") {
    confidence -= 10; // Skeptics less confident
  }

  return Math.min(100, Math.max(20, Math.round(confidence)));
}

/**
 * Generates reasoning for a model's position
 */
function generateReasoning(
  modelType: string,
  evidence: ScoredEvidence[],
  position: string,
): string {
  const topEvidence = evidence[0];
  const avgScore = evidence.reduce((sum, e) => sum + e.overallScore, 0) / evidence.length;

  return `${modelType} perspective: Based on ${evidence.length} signals with average confidence ${Math.round(avgScore)}%, 
  the strongest indicator is "${topEvidence?.title || "N/A"}" (score: ${topEvidence?.overallScore || 0}%). 
  This leads to the position that ${position.toLowerCase()}`;
}

/**
 * Identifies challenges to a model's position
 */
function identifyModelChallenges(modelType: string, evidence: ScoredEvidence[]): string[] {
  const challenges: string[] = [];

  const lowScoreEvidence = evidence.filter((e) => e.overallScore < 50);
  const oldEvidence = evidence.filter((e) => e.factors.recency < 30);
  const lowCorroboration = evidence.filter((e) => e.factors.corroboration < 30);

  if (lowScoreEvidence.length > 0) {
    challenges.push(`${lowScoreEvidence.length} low-confidence signals contradict this position`);
  }

  if (oldEvidence.length > 0) {
    challenges.push(`${oldEvidence.length} signals are outdated`);
  }

  if (lowCorroboration.length > 0) {
    challenges.push(`${lowCorroboration.length} signals lack corroboration`);
  }

  if (modelType === "optimist" && evidence.some((e) => e.factors.momentum < 40)) {
    challenges.push("Some evidence shows declining momentum");
  }

  if (modelType === "skeptic" && evidence.some((e) => e.overallScore > 85)) {
    challenges.push("High-quality evidence contradicts skepticism");
  }

  return challenges.slice(0, 3); // Return top 3 challenges
}

/**
 * Calculates consensus score among models (0-100)
 */
function calculateConsensusScore(positions: ModelPosition[]): number {
  if (positions.length < 2) return 50;

  // Calculate average confidence
  const avgConfidence = positions.reduce((sum, p) => sum + p.confidence, 0) / positions.length;

  // Calculate position similarity (simple heuristic)
  // If all models have similar confidence, they likely agree
  const confidenceVariance = positions.reduce(
    (sum, p) => sum + Math.pow(p.confidence - avgConfidence, 2),
    0
  ) / positions.length;

  // Lower variance = higher consensus
  const consensusFromVariance = Math.max(0, 100 - confidenceVariance);

  // Average with confidence level
  return Math.round((avgConfidence + consensusFromVariance) / 2);
}

/**
 * Identifies areas where models disagree
 */
function identifyConflictAreas(positions: ModelPosition[]): string[] {
  const conflicts: string[] = [];

  // Find positions with very different confidence levels
  const confidences = positions.map((p) => p.confidence);
  const maxConfidence = Math.max(...confidences);
  const minConfidence = Math.min(...confidences);

  if (maxConfidence - minConfidence > 30) {
    conflicts.push("Confidence levels vary significantly among models");
  }

  // Find models with opposite types
  const hasOptimist = positions.some((p) => p.modelType === "optimist");
  const hasSkeptic = positions.some((p) => p.modelType === "skeptic");

  if (hasOptimist && hasSkeptic) {
    conflicts.push("Optimistic and skeptical interpretations diverge");
  }

  // Check for evidence disagreement
  const allEvidence = new Set<string>();
  positions.forEach((p) => p.supportingEvidence.forEach((e) => allEvidence.add(e)));

  if (allEvidence.size > 10) {
    conflicts.push("Models rely on different evidence subsets");
  }

  return conflicts;
}

/**
 * Generates synthesized perspective from debate
 */
function generateSynthesis(positions: ModelPosition[], consensusScore: number): string {
  const topPositions = positions.sort((a, b) => b.confidence - a.confidence).slice(0, 3);

  const consensusLevel =
    consensusScore > 75 ? "strong consensus" : consensusScore > 50 ? "moderate agreement" : "significant disagreement";

  const synthesis = `Multi-model debate shows ${consensusLevel} (${Math.round(consensusScore)}% consensus). 
  Leading perspectives: ${topPositions.map((p) => `${p.modelName} (${p.confidence}% confidence)`).join(", ")}. 
  Synthesized view: The evidence supports a nuanced understanding that combines analytical rigor with emerging opportunities, 
  tempered by pragmatic implementation considerations.`;

  return synthesis;
}
