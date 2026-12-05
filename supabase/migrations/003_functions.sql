-- STEP 3: Functions
-- Set search_path = '' on each; revoke execute from public, anon, authenticated; grant to service_role only

-- check_rate_limit: atomic upsert per window, return false if limit exceeded
CREATE OR REPLACE FUNCTION public.check_rate_limit(
    p_key_hash text,
    p_hourly_limit int,
    p_daily_limit int
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_hourly_count int;
    v_daily_count int;
    v_now timestamptz := now();
    v_hour_start timestamptz := date_trunc('hour', v_now);
    v_day_start timestamptz := date_trunc('day', v_now);
BEGIN
    -- Hourly window upsert and count
    INSERT INTO public.rate_limits (key_hash, window_kind, window_start, count)
    VALUES (p_key_hash, 'hour', v_hour_start, 1)
    ON CONFLICT (key_hash, window_kind, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count INTO v_hourly_count;

    IF v_hourly_count > p_hourly_limit THEN
        RETURN false;
    END IF;

    -- Daily window upsert and count
    INSERT INTO public.rate_limits (key_hash, window_kind, window_start, count)
    VALUES (p_key_hash, 'day', v_day_start, 1)
    ON CONFLICT (key_hash, window_kind, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count INTO v_daily_count;

    IF v_daily_count > p_daily_limit THEN
        RETURN false;
    END IF;

    RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_rate_limit(text, int, int) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, int, int) TO service_role;

-- increment_daily_usage: atomic, returns false if cap reached
CREATE OR REPLACE FUNCTION public.increment_daily_usage(
    p_kind text,
    p_cap int
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_count int;
    v_today date := current_date;
BEGIN
    INSERT INTO public.daily_usage (day, kind, count)
    VALUES (v_today, p_kind, 1)
    ON CONFLICT (day, kind)
    DO UPDATE SET count = daily_usage.count + 1
    RETURNING count INTO v_count;

    IF v_count > p_cap THEN
        RETURN false;
    END IF;

    RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_daily_usage(text, int) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_daily_usage(text, int) TO service_role;

-- cleanup_expired: deletes expired check_cache rows and rate_limits older than 2 days
CREATE OR REPLACE FUNCTION public.cleanup_expired()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    DELETE FROM public.check_cache
    WHERE expires_at < now();

    DELETE FROM public.rate_limits
    WHERE window_start < now() - interval '2 days';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cleanup_expired() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_expired() TO service_role;

-- Schedule cleanup_expired hourly via pg_cron if available
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
        PERFORM cron.schedule(
            'cleanup-expired-hourly',
            '0 * * * *',  -- every hour at minute 0
            'SELECT public.cleanup_expired();'
        );
    END IF;
END;
$$;