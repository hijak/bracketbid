CREATE TABLE `auction_bids` (
	`id` varchar(36) NOT NULL,
	`lot_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`bidder_name` varchar(255) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`max_bid` decimal(10,2),
	`type` varchar(20) NOT NULL DEFAULT 'manual',
	`is_winning` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `auction_bids_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auction_lots` (
	`id` varchar(36) NOT NULL,
	`auction_id` varchar(36) NOT NULL,
	`lot_number` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`images` json,
	`starting_bid` decimal(10,2) NOT NULL,
	`buy_now_price` decimal(10,2),
	`min_increment` decimal(10,2) NOT NULL,
	`current_bid` decimal(10,2) DEFAULT '0',
	`bid_count` int DEFAULT 0,
	`status` varchar(20) NOT NULL DEFAULT 'active',
	`winner_id` varchar(36),
	`sold_price` decimal(10,2),
	`closes_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `auction_lots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auctions` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`type` varchar(20) NOT NULL DEFAULT 'silent',
	`status` varchar(20) NOT NULL DEFAULT 'draft',
	`start_time` timestamp,
	`end_time` timestamp,
	`soft_close_minutes` int DEFAULT 5,
	`event_id` varchar(36) NOT NULL,
	`settings` json,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `auctions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `event_participants` (
	`id` varchar(36) NOT NULL,
	`event_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`participant_name` varchar(255) NOT NULL,
	`email` varchar(255),
	`role` varchar(20) NOT NULL DEFAULT 'participant',
	`checked_in` boolean DEFAULT false,
	`checked_in_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `event_participants_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_user_idx` UNIQUE(`event_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`venue` varchar(255),
	`start_date` timestamp NOT NULL,
	`end_date` timestamp,
	`code` varchar(20) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'draft',
	`organization_id` varchar(36) NOT NULL,
	`created_by` varchar(36) NOT NULL,
	`settings` json,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`),
	CONSTRAINT `events_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `oauth_accounts` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`provider` varchar(50) NOT NULL,
	`provider_account_id` varchar(255) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`expires_at` timestamp,
	`token_type` varchar(50),
	`scope` text,
	`id_token` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `oauth_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `provider_account_unique` UNIQUE(`provider`,`provider_account_id`)
);
--> statement-breakpoint
CREATE TABLE `organization_members` (
	`id` varchar(36) NOT NULL,
	`organization_id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`role` varchar(20) NOT NULL DEFAULT 'member',
	`invited_by` varchar(36),
	`joined_at` timestamp DEFAULT (now()),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `organization_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `org_user_unique` UNIQUE(`organization_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`description` text,
	`plan` varchar(20) NOT NULL DEFAULT 'free',
	`owner_id` varchar(36) NOT NULL,
	`settings` json,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `organizations_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `tournament_matches` (
	`id` varchar(36) NOT NULL,
	`tournament_id` varchar(36) NOT NULL,
	`round` int NOT NULL,
	`table` int,
	`player1_id` varchar(36) NOT NULL,
	`player2_id` varchar(36),
	`result` varchar(20),
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`started_at` timestamp,
	`completed_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `tournament_matches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tournament_players` (
	`id` varchar(36) NOT NULL,
	`tournament_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`player_name` varchar(255) NOT NULL,
	`seed` int,
	`points` decimal(5,2) DEFAULT '0',
	`wins` int DEFAULT 0,
	`losses` int DEFAULT 0,
	`draws` int DEFAULT 0,
	`buchholz` decimal(8,2) DEFAULT '0',
	`checked_in` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `tournament_players_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tournaments` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`format` varchar(20) NOT NULL,
	`max_players` int,
	`rounds` int,
	`current_round` int DEFAULT 0,
	`status` varchar(20) NOT NULL DEFAULT 'draft',
	`event_id` varchar(36) NOT NULL,
	`settings` json,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tournaments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(36) NOT NULL,
	`email` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`avatar` varchar(500),
	`password_hash` varchar(255),
	`email_verified` boolean DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `lot_idx` ON `auction_bids` (`lot_id`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `auction_bids` (`user_id`);--> statement-breakpoint
CREATE INDEX `amount_idx` ON `auction_bids` (`amount`);--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `auction_bids` (`created_at`);--> statement-breakpoint
CREATE INDEX `auction_lot_idx` ON `auction_lots` (`auction_id`,`lot_number`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `auction_lots` (`status`);--> statement-breakpoint
CREATE INDEX `closes_at_idx` ON `auction_lots` (`closes_at`);--> statement-breakpoint
CREATE INDEX `event_idx` ON `auctions` (`event_id`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `auctions` (`status`);--> statement-breakpoint
CREATE INDEX `event_idx` ON `event_participants` (`event_id`);--> statement-breakpoint
CREATE INDEX `role_idx` ON `event_participants` (`role`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `events` (`code`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `events` (`organization_id`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `events` (`status`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `oauth_accounts` (`user_id`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `organization_members` (`organization_id`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `organization_members` (`user_id`);--> statement-breakpoint
CREATE INDEX `slug_idx` ON `organizations` (`slug`);--> statement-breakpoint
CREATE INDEX `owner_idx` ON `organizations` (`owner_id`);--> statement-breakpoint
CREATE INDEX `tournament_round_idx` ON `tournament_matches` (`tournament_id`,`round`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `tournament_matches` (`status`);--> statement-breakpoint
CREATE INDEX `tournament_idx` ON `tournament_players` (`tournament_id`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `tournament_players` (`user_id`);--> statement-breakpoint
CREATE INDEX `event_idx` ON `tournaments` (`event_id`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `tournaments` (`status`);--> statement-breakpoint
CREATE INDEX `email_idx` ON `users` (`email`);