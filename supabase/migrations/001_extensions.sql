-- STEP 1: Extensions
-- Enable vector and pg_trgm in the extensions schema

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;