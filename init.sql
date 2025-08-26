-- BracketBid Database Initialization
-- This file is run when MySQL container starts for the first time

CREATE DATABASE IF NOT EXISTS bracketbid;
USE bracketbid;

-- Grant permissions to the bracketbid user
GRANT ALL PRIVILEGES ON bracketbid.* TO 'bracketbid'@'%';
FLUSH PRIVILEGES;

-- Create basic tables structure (will be replaced by proper migrations)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS organizations (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    plan ENUM('free', 'pro') DEFAULT 'free',
    owner_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    venue VARCHAR(255),
    start_date DATETIME NOT NULL,
    end_date DATETIME,
    code VARCHAR(50) UNIQUE NOT NULL,
    status ENUM('draft', 'active', 'completed', 'cancelled') DEFAULT 'draft',
    organization_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- Insert demo data
INSERT IGNORE INTO users (id, email, name, password_hash) VALUES 
('demo-user-1', 'demo@bracketbid.com', 'Demo User', '$2a$10$rOCvZeG7byCgJ5.hPPD2nO.C/GAK9Mm9zBcSTXv3L3k9J1Qv3jKJ.');

INSERT IGNORE INTO organizations (id, name, slug, plan, owner_id) VALUES 
('org-1', 'London Chess Club', 'london-chess-club', 'pro', 'demo-user-1'),
('org-2', 'Community Center Events', 'community-center-events', 'free', 'demo-user-1'),
('org-3', 'Charity Auction Society', 'charity-auction-society', 'pro', 'demo-user-1');