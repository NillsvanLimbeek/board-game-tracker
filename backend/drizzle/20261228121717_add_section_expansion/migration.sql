ALTER TABLE `sections` ADD `expansion_id` integer REFERENCES expansions(id) ON DELETE CASCADE;--> statement-breakpoint
CREATE INDEX `sections_expansion_id` ON `sections` (`expansion_id`);