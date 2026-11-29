-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Table 1: assessments (Screen 1 & Screen 3)
CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_name VARCHAR(255) NOT NULL,
    user_type VARCHAR(50) NOT NULL DEFAULT 'SME', -- 'SME' or 'Individual'
    country VARCHAR(100) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    
    -- Scores & Tiers
    financial_score INTEGER NOT NULL CHECK (financial_score >= 0 AND financial_score <= 100),
    green_score INTEGER NOT NULL CHECK (green_score >= 0 AND green_score <= 100),
    financing_tier VARCHAR(100) NOT NULL, -- e.g. 'Tier 1 (Prime Green)', 'Tier 2 (Transition)', 'Tier 3 (Seed)'
    impact_tag VARCHAR(100) NOT NULL, -- e.g. 'Solar Powered', 'Zero Waste', 'AgriTech Clean'
    
    -- Verification & Publication to Screen 3
    is_published BOOLEAN NOT NULL DEFAULT false,
    
    -- Additional Metadata
    raw_inputs JSONB,
    recommendations JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Table 2: country_analytics (Screen 2: Country & Lender Radar)
CREATE TABLE IF NOT EXISTS country_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country VARCHAR(100) UNIQUE NOT NULL,
    country_code VARCHAR(10) NOT NULL,
    region VARCHAR(100) NOT NULL,
    financial_inclusion_pct NUMERIC(5, 2) NOT NULL,
    digital_payment_adoption_pct NUMERIC(5, 2) NOT NULL,
    climate_vulnerability_index NUMERIC(5, 2) NOT NULL,
    green_readiness_score NUMERIC(5, 2) NOT NULL,
    capital_deployment_score NUMERIC(5, 2) NOT NULL,
    active_green_smes_count INTEGER NOT NULL DEFAULT 0,
    findex_insights TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_assessments_published ON assessments(is_published);
CREATE INDEX IF NOT EXISTS idx_assessments_country_sector ON assessments(country, sector);
