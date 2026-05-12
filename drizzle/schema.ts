import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Search sessions - tracks each user's search inquiry
 */
export const searchSessions = mysqlTable("search_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  originalPrompt: text("original_prompt").notNull(),
  expandedVectors: json("expanded_vectors").notNull(), // Array of expanded search vectors
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export type SearchSession = typeof searchSessions.$inferSelect;
export type InsertSearchSession = typeof searchSessions.$inferInsert;

/**
 * Evidence signals - individual data points from sources
 */
export const evidenceSignals = mysqlTable("evidence_signals", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("session_id").notNull(),
  source: varchar("source", { length: 64 }).notNull(), // google-news, product-hunt, ycombinator, etc.
  title: text("title").notNull(),
  content: text("content"),
  url: varchar("url", { length: 2048 }),
  author: varchar("author", { length: 255 }),
  publishedAt: timestamp("published_at"),
  relevanceScore: decimal("relevance_score", { precision: 5, scale: 2 }).notNull(), // 0-100
  credibilityScore: decimal("credibility_score", { precision: 5, scale: 2 }).notNull(), // 0-100
  momentum: decimal("momentum", { precision: 5, scale: 2 }), // trending indicator
  metadata: json("metadata"), // source-specific data
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type EvidenceSignal = typeof evidenceSignals.$inferSelect;
export type InsertEvidenceSignal = typeof evidenceSignals.$inferInsert;

/**
 * Debate rounds - tracks each round of multi-model debate
 */
export const debateRounds = mysqlTable("debate_rounds", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("session_id").notNull(),
  roundNumber: int("round_number").notNull(),
  modelPositions: json("model_positions").notNull(), // Array of model perspectives
  consensusScore: decimal("consensus_score", { precision: 5, scale: 2 }), // 0-100
  conflictAreas: json("conflict_areas"), // Areas where models disagree
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DebateRound = typeof debateRounds.$inferSelect;
export type InsertDebateRound = typeof debateRounds.$inferInsert;

/**
 * Intelligence briefs - final output with strategic implications
 */
export const intelligenceBriefs = mysqlTable("intelligence_briefs", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("session_id").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary").notNull(),
  keyFindings: json("key_findings").notNull(), // Array of key insights
  strategicImplications: text("strategic_implications"),
  opportunities: json("opportunities"), // Array of identified opportunities
  risks: json("risks"), // Array of identified risks
  recommendedActions: json("recommended_actions"), // Array of action items
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 2 }).notNull(), // 0-100
  sourceAttribution: json("source_attribution").notNull(), // Maps findings to sources
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type IntelligenceBrief = typeof intelligenceBriefs.$inferSelect;
export type InsertIntelligenceBrief = typeof intelligenceBriefs.$inferInsert;

/**
 * Search memory - persistent user search history and patterns
 */
export const searchMemory = mysqlTable("search_memory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  sessionId: int("session_id"),
  searchTopic: varchar("search_topic", { length: 255 }).notNull(),
  keyTerms: json("key_terms"), // Array of important terms
  patterns: json("patterns"), // Identified patterns from searches
  insights: text("insights"),
  lastAccessedAt: timestamp("last_accessed_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SearchMemory = typeof searchMemory.$inferSelect;
export type InsertSearchMemory = typeof searchMemory.$inferInsert;

/**
 * Source configuration - stores API keys and settings for each source connector
 */
export const sourceConfigs = mysqlTable("source_configs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id"),
  sourceName: varchar("source_name", { length: 64 }).notNull(), // google-news, product-hunt, etc.
  isEnabled: boolean("is_enabled").default(true).notNull(),
  apiKey: varchar("api_key", { length: 1024 }),
  customSettings: json("custom_settings"),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SourceConfig = typeof sourceConfigs.$inferSelect;
export type InsertSourceConfig = typeof sourceConfigs.$inferInsert;

/**
 * Debate agent profiles - stores configuration for different debate models
 */
export const debateAgents = mysqlTable("debate_agents", {
  id: int("id").autoincrement().primaryKey(),
  agentName: varchar("agent_name", { length: 128 }).notNull(),
  agentType: mysqlEnum("agent_type", ["analyst", "skeptic", "optimist", "pragmatist", "visionary"]).notNull(),
  systemPrompt: text("system_prompt").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DebateAgent = typeof debateAgents.$inferSelect;
export type InsertDebateAgent = typeof debateAgents.$inferInsert;

/**
 * API Credentials - stores encrypted API keys for external services
 */
export const apiCredentials = mysqlTable("api_credentials", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  serviceName: varchar("service_name", { length: 128 }).notNull(), // google-news, product-hunt, eleven-labs, etc.
  credentialType: varchar("credential_type", { length: 64 }).notNull(), // api_key, oauth_token, etc.
  encryptedValue: text("encrypted_value").notNull(), // Encrypted credential
  isActive: boolean("is_active").default(true).notNull(),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ApiCredential = typeof apiCredentials.$inferSelect;
export type InsertApiCredential = typeof apiCredentials.$inferInsert;

/**
 * Conversation sessions - tracks 11Labs conversation history
 */
export const conversationSessions = mysqlTable("conversation_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  sessionId: varchar("session_id", { length: 128 }).notNull().unique(),
  searchSessionId: int("search_session_id"),
  messageCount: int("message_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ConversationSession = typeof conversationSessions.$inferSelect;
export type InsertConversationSession = typeof conversationSessions.$inferInsert;

/**
 * Conversation messages - stores individual messages in conversation sessions
 */
export const conversationMessages = mysqlTable("conversation_messages", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("session_id").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: text("content").notNull(),
  voiceId: varchar("voice_id", { length: 128 }),
  audioUrl: varchar("audio_url", { length: 2048 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type InsertConversationMessage = typeof conversationMessages.$inferInsert;
