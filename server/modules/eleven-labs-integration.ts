/**
 * 11Labs Integration Module
 * Provides embedded conversational AI with high-rate native conversation
 * Handles voice input/output and conversation history
 */

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  voiceId?: string;
}

export interface ConversationSession {
  sessionId: string;
  userId: number;
  messages: ConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface ElevenLabsConfig {
  apiKey: string;
  voiceId: string;
  modelId: string;
  stability: number; // 0-1
  similarityBoost: number; // 0-1
}

/**
 * Initialize 11Labs conversation session
 */
export function initializeConversationSession(
  userId: number,
  sessionId: string
): ConversationSession {
  return {
    sessionId,
    userId,
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true,
  };
}

/**
 * Add message to conversation session
 */
export function addMessageToSession(
  session: ConversationSession,
  role: "user" | "assistant",
  content: string
): ConversationSession {
  return {
    ...session,
    messages: [
      ...session.messages,
      {
        role,
        content,
        timestamp: new Date(),
      },
    ],
    updatedAt: new Date(),
  };
}

/**
 * Format conversation for 11Labs API
 */
export function formatConversationForAPI(
  session: ConversationSession
): Array<{ role: string; content: string }> {
  return session.messages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));
}

/**
 * Generate conversation context for debate queries
 */
export function generateDebateContext(
  query: string,
  debatePositions: Array<{
    modelType: string;
    position: string;
    confidence: number;
  }>
): string {
  const positionsText = debatePositions
    .map(
      (p) =>
        `${p.modelType}: ${p.position} (confidence: ${p.confidence}%)`
    )
    .join("\n");

  return `
Based on the search query: "${query}"

Multiple AI perspectives have analyzed this topic:

${positionsText}

Please synthesize these perspectives into a coherent analysis and help me understand the key implications and next steps.
  `.trim();
}

/**
 * Validate 11Labs configuration
 */
export function validateElevenLabsConfig(config: ElevenLabsConfig): boolean {
  return (
    !!config.apiKey &&
    !!config.voiceId &&
    !!config.modelId &&
    config.stability >= 0 &&
    config.stability <= 1 &&
    config.similarityBoost >= 0 &&
    config.similarityBoost <= 1
  );
}

/**
 * Build 11Labs API request
 */
export function buildElevenLabsRequest(
  text: string,
  config: ElevenLabsConfig
): {
  text: string;
  voice_settings: {
    stability: number;
    similarity_boost: number;
  };
  model_id: string;
} {
  return {
    text,
    voice_settings: {
      stability: config.stability,
      similarity_boost: config.similarityBoost,
    },
    model_id: config.modelId,
  };
}

/**
 * Parse 11Labs response
 */
export function parseElevenLabsResponse(
  response: ArrayBuffer
): {
  audioData: Uint8Array;
  duration?: number;
} {
  return {
    audioData: new Uint8Array(response),
  };
}
