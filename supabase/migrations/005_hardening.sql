-- STEP 5: Hardening
-- 1. Fix normalize_bad_indicator_value() with SET search_path = ''
-- 2. Update cleanup_expired() to include telegram_user_modes
-- 3. Enable pg_cron and schedule cleanup_expired() hourly

-- 1. Recreate normalize_bad_indicator_value() with SET search_path = ''
CREATE OR REPLACE FUNCTION public.normalize_bad_indicator_value()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
    NEW.value := lower(trim(NEW.value));
    RETURN NEW;
END;
$$;

-- Ensure trigger still exists (idempotent)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgname = 'bad_indicators_normalize_value'
    ) THEN
        CREATE TRIGGER bad_indicators_normalize_value
            BEFORE INSERT OR UPDATE ON public.bad_indicators
            FOR EACH ROW EXECUTE FUNCTION public.normalize_bad_indicator_value();
    END IF;
END;
$$;

-- 2. Update cleanup_expired() to include telegram_user_modes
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

    DELETE FROM public.telegram_user_modes
    WHERE expires_at < now();
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cleanup_expired() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_expired() TO service_role;

-- 3. Enable pg_cron and schedule cleanup_expired() hourly
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Unschedule any existing job with same name
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'cleanup-expired-hourly';

-- Schedule hourly at minute 0
SELECT cron.schedule(
    'cleanup-expired-hourly',
    '0 * * * *',
    'SELECT public.cleanup_expired();'
);