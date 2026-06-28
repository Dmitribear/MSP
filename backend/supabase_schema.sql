-- MedServicePrice.kz schema for Supabase
-- Run this in Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- clinics
CREATE TABLE IF NOT EXISTS clinics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(256) NOT NULL,
    slug VARCHAR(128) NOT NULL UNIQUE,
    city VARCHAR(128),
    address TEXT,
    phone VARCHAR(64),
    website VARCHAR(512),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_clinics_city ON clinics(city);
CREATE INDEX IF NOT EXISTS ix_clinics_slug ON clinics(slug);

-- normalized_services
CREATE TABLE IF NOT EXISTS normalized_services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    standard_name VARCHAR(512) NOT NULL UNIQUE,
    category VARCHAR(256) NOT NULL DEFAULT 'Прочее',
    subcategory VARCHAR(256),
    description TEXT,
    synonyms TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_nsvc_standard_name ON normalized_services(standard_name);
CREATE INDEX IF NOT EXISTS ix_nsvc_category ON normalized_services(category);
CREATE INDEX IF NOT EXISTS ix_nsvc_trgm ON normalized_services USING gin(standard_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS ix_nsvc_fts ON normalized_services
    USING gin(to_tsvector('russian', coalesce(standard_name,'') || ' ' || coalesce(synonyms,'')));

-- services (raw names from parsers)
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    raw_name VARCHAR(512) NOT NULL UNIQUE,
    normalized_service_id UUID REFERENCES normalized_services(id) ON DELETE SET NULL,
    match_confidence FLOAT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_services_raw_name ON services(raw_name);

-- parser_sources
CREATE TABLE IF NOT EXISTS parser_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    name VARCHAR(256) NOT NULL,
    parser_class VARCHAR(128) NOT NULL,
    url VARCHAR(1024),
    schedule VARCHAR(64),
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMPTZ,
    last_success_at TIMESTAMPTZ,
    extra_config TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_ps_clinic_id ON parser_sources(clinic_id);
CREATE INDEX IF NOT EXISTS ix_ps_parser_class ON parser_sources(parser_class);

-- parser_logs
CREATE TABLE IF NOT EXISTS parser_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID NOT NULL REFERENCES parser_sources(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at TIMESTAMPTZ,
    status VARCHAR(32) NOT NULL DEFAULT 'running',
    rows_fetched INTEGER NOT NULL DEFAULT 0,
    rows_inserted INTEGER NOT NULL DEFAULT 0,
    rows_updated INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    triggered_by VARCHAR(64) NOT NULL DEFAULT 'scheduler'
);
CREATE INDEX IF NOT EXISTS ix_pl_source_id ON parser_logs(source_id);
CREATE INDEX IF NOT EXISTS ix_pl_started_at ON parser_logs(started_at);

-- price_records
CREATE TABLE IF NOT EXISTS price_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    normalized_service_id UUID REFERENCES normalized_services(id) ON DELETE SET NULL,
    price NUMERIC(12,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'KZT',
    valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
    valid_to TIMESTAMPTZ,
    source_url VARCHAR(1024),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_pr_clinic_id ON price_records(clinic_id);
CREATE INDEX IF NOT EXISTS ix_pr_service_id ON price_records(service_id);
CREATE INDEX IF NOT EXISTS ix_pr_normalized_service_id ON price_records(normalized_service_id);
CREATE INDEX IF NOT EXISTS ix_pr_valid_from ON price_records(valid_from);
CREATE INDEX IF NOT EXISTS ix_pr_clinic_norm_svc ON price_records(clinic_id, normalized_service_id);

-- price_history
CREATE TABLE IF NOT EXISTS price_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    normalized_service_id UUID NOT NULL REFERENCES normalized_services(id) ON DELETE CASCADE,
    price NUMERIC(12,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'KZT',
    observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    source_url VARCHAR(1024)
);
CREATE INDEX IF NOT EXISTS ix_ph_clinic_id ON price_history(clinic_id);
CREATE INDEX IF NOT EXISTS ix_ph_normalized_service_id ON price_history(normalized_service_id);
CREATE INDEX IF NOT EXISTS ix_ph_observed_at ON price_history(observed_at);

-- unmatched_services
DO $$ BEGIN
  CREATE TYPE unmatched_status AS ENUM ('pending','confirmed','rejected','new_service');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
CREATE TABLE IF NOT EXISTS unmatched_services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    raw_name VARCHAR(512) NOT NULL,
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    suggested_match_id UUID REFERENCES normalized_services(id) ON DELETE SET NULL,
    suggested_confidence FLOAT,
    status unmatched_status NOT NULL DEFAULT 'pending',
    reviewed_by VARCHAR(256),
    reviewed_at TIMESTAMPTZ,
    context JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- price_subscriptions
CREATE TABLE IF NOT EXISTS price_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_email VARCHAR(256) NOT NULL,
    normalized_service_id UUID NOT NULL REFERENCES normalized_services(id) ON DELETE CASCADE,
    clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
    target_price NUMERIC(12,2),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_email, normalized_service_id, clinic_id)
);

-- price_notifications
CREATE TABLE IF NOT EXISTS price_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID NOT NULL REFERENCES price_subscriptions(id) ON DELETE CASCADE,
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    old_price NUMERIC(12,2) NOT NULL,
    new_price NUMERIC(12,2) NOT NULL,
    change_pct FLOAT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (allow anon reads for public data)
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE normalized_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read clinics" ON clinics FOR SELECT USING (true);
CREATE POLICY "public read normalized_services" ON normalized_services FOR SELECT USING (true);
CREATE POLICY "public read services" ON services FOR SELECT USING (true);
CREATE POLICY "public read price_records" ON price_records FOR SELECT USING (true);
CREATE POLICY "public read price_history" ON price_history FOR SELECT USING (true);
