CREATE TABLE `debate_agents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agent_name` varchar(128) NOT NULL,
	`agent_type` enum('analyst','skeptic','optimist','pragmatist','visionary') NOT NULL,
	`system_prompt` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `debate_agents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `debate_rounds` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` int NOT NULL,
	`round_number` int NOT NULL,
	`model_positions` json NOT NULL,
	`consensus_score` decimal(5,2),
	`conflict_areas` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `debate_rounds_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidence_signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` int NOT NULL,
	`source` varchar(64) NOT NULL,
	`title` text NOT NULL,
	`content` text,
	`url` varchar(2048),
	`author` varchar(255),
	`published_at` timestamp,
	`relevance_score` decimal(5,2) NOT NULL,
	`credibility_score` decimal(5,2) NOT NULL,
	`momentum` decimal(5,2),
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evidence_signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `intelligence_briefs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`session_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`summary` text NOT NULL,
	`key_findings` json NOT NULL,
	`strategic_implications` text,
	`opportunities` json,
	`risks` json,
	`recommended_actions` json,
	`confidence_score` decimal(5,2) NOT NULL,
	`source_attribution` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `intelligence_briefs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `search_memory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`session_id` int,
	`search_topic` varchar(255) NOT NULL,
	`key_terms` json,
	`patterns` json,
	`insights` text,
	`last_accessed_at` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `search_memory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `search_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`original_prompt` text NOT NULL,
	`expanded_vectors` json NOT NULL,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`completed_at` timestamp,
	CONSTRAINT `search_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `source_configs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`source_name` varchar(64) NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT true,
	`api_key` varchar(1024),
	`custom_settings` json,
	`last_synced_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `source_configs_id` PRIMARY KEY(`id`)
);
