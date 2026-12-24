CREATE TABLE `expansions` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`game_id` integer NOT NULL,
	`name` text NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	CONSTRAINT `fk_expansions_game_id_games_id_fk` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE UNIQUE INDEX `expansions_game_id_name_lower_unique` ON `expansions` (`game_id`,lower("name"));