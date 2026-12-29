ALTER TABLE `house_rules` ADD `expansion_id` integer REFERENCES expansions(id) ON DELETE CASCADE;--> statement-breakpoint
CREATE INDEX `house_rules_expansion_id` ON `house_rules` (`expansion_id`);