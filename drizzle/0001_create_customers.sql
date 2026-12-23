CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`company` varchar(180),
	`document` varchar(32),
	`phone` varchar(32) NOT NULL,
	`email` varchar(320),
	`city` varchar(120),
	`vehicle` varchar(160),
	`plate` varchar(16),
	`notes` text,
	`status` enum('complete','pending','inactive') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
