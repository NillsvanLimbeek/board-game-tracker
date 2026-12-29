CREATE TABLE `house_rules` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`game_id` integer NOT NULL,
	`text` text NOT NULL,
	`section_id` integer,
	CONSTRAINT `fk_house_rules_game_id_games_id_fk` FOREIGN KEY (`game_id`) REFERENCES `games`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_house_rules_section_id_sections_id_fk` FOREIGN KEY (`section_id`) REFERENCES `sections`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE INDEX `house_rules_game_id` ON `house_rules` (`game_id`);--> statement-breakpoint
CREATE INDEX `house_rules_section_id` ON `house_rules` (`section_id`);