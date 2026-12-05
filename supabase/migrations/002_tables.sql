-- STEP 2: Tables (all in public schema)

-- 1. scam_examples
CREATE TABLE public.scam_examples (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category text NOT NULL,
    pattern_text text NOT NULL,
    language text NOT NULL DEFAULT 'en',
    source text,
    source_url text,
    active boolean NOT NULL DEFAULT true,
    added_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX scam_examples_pattern_text_trgm_idx
    ON public.scam_examples USING gin (pattern_text extensions.gin_trgm_ops);

-- 2. bad_indicators
CREATE TABLE public.bad_indicators (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text NOT NULL CHECK (kind IN ('domain','phone','upi_id','package_name','url')),
    value text NOT NULL,
    category text,
    source text,
    source_url text,
    confidence smallint,
    active boolean NOT NULL DEFAULT true,
    added_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (kind, value)
);

-- Normalize value to lowercase and trimmed on insert/update
CREATE OR REPLACE FUNCTION public.normalize_bad_indicator_value()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.value := lower(trim(NEW.value));
    RETURN NEW;
END;
$$;

CREATE TRIGGER bad_indicators_normalize_value
    BEFORE INSERT OR UPDATE ON public.bad_indicators
    FOR EACH ROW EXECUTE FUNCTION public.normalize_bad_indicator_value();

-- 3. known_apps
CREATE TABLE public.known_apps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    package_name text NOT NULL UNIQUE,
    app_name text,
    developer text,
    official_signer_sha256 text,
    category text,
    is_official boolean,
    risk_notes text,
    source_url text,
    last_verified date
);

-- 4. bank_helplines
CREATE TABLE public.bank_helplines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_slug text NOT NULL UNIQUE,
    bank_name text NOT NULL,
    aliases text[],
    helpline_247 text,
    alt_numbers text[],
    fraud_email text,
    freeze_sms_instruction text,
    source_url text,
    last_verified date,
    verified boolean NOT NULL DEFAULT false,
    CHECK (verified = false OR (source_url IS NOT NULL AND last_verified IS NOT NULL))
);

-- 5. rate_limits
CREATE TABLE public.rate_limits (
    key_hash text NOT NULL,
    window_kind text NOT NULL CHECK (window_kind IN ('hour','day')),
    window_start timestamptz NOT NULL,
    count int NOT NULL DEFAULT 1,
    PRIMARY KEY (key_hash, window_kind, window_start)
);

-- 6. check_cache
CREATE TABLE public.check_cache (
    cache_key text PRIMARY KEY,
    mode text NOT NULL,
    result jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);

CREATE INDEX check_cache_expires_at_idx ON public.check_cache (expires_at);

-- 7. daily_usage
CREATE TABLE public.daily_usage (
    day date NOT NULL,
    kind text NOT NULL,
    count int NOT NULL DEFAULT 0,
    PRIMARY KEY (day, kind)
);

-- Enable Row Level Security on ALL tables
ALTER TABLE public.scam_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bad_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.known_apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_helplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_usage ENABLE ROW LEVEL SECURITY;