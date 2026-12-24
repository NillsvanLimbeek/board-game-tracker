CREATE TABLE `sections` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`game_id` integer NOT NULL,
	`heading` text NOT NULL,
	`text` text DEFAULT '' NOT NULL,
	CONSTRAINT `fk_sections_game_id_games_id_fk` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX `sections_game_id` ON `sections` (`game_id`);