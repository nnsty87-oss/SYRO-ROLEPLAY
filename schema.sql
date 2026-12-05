CREATE TABLE IF NOT EXISTS syro_staff (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(40) NOT NULL UNIQUE,
  display_name VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('owner','cofounder','admin','moderator','helper') NOT NULL DEFAULT 'helper',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS syro_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category VARCHAR(32) NOT NULL,
  action VARCHAR(64) NOT NULL,
  actor_name VARCHAR(80) NOT NULL DEFAULT 'Server',
  actor_id VARCHAR(64) NULL,
  target_name VARCHAR(80) NULL,
  target_id VARCHAR(64) NULL,
  details TEXT NULL,
  source VARCHAR(24) NOT NULL DEFAULT 'fivem',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_syro_logs_created (created_at),
  INDEX idx_syro_logs_category (category),
  INDEX idx_syro_logs_actor (actor_id),
  INDEX idx_syro_logs_target (target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS syro_tickets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_number BIGINT UNSIGNED NOT NULL UNIQUE,
  author_name VARCHAR(80) NOT NULL,
  author_identifier VARCHAR(80) NULL,
  subject VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('open','in_progress','closed') NOT NULL DEFAULT 'open',
  assigned_staff_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_syro_ticket_staff FOREIGN KEY (assigned_staff_id) REFERENCES syro_staff(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
