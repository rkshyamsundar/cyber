-- STEP 4: Telegram user mode table
-- Stores pending mode per user with 10-minute expiry
-- Never stores message text, only hashed user_id and mode

CREATE TABLE public.telegram_user_modes (
    user_id_hash text PRIMARY KEY,
    mode text NOT NULL CHECK (mode IN ('scam_check','app_check')),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);

CREATE INDEX telegram_user_modes_expires_at_idx
    ON public.telegram_user_modes (expires_at);

ALTER TABLE public.telegram_user_modes ENABLE ROW LEVEL SECURITY;

-- Function to set user mode (called by backend with service_role)
CREATE OR REPLACE FUNCTION public.set_telegram_mode(
    p_user_id_hash text,
    p_mode text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.telegram_user_modes (user_id_hash, mode, expires_at)
    VALUES (p_user_id_hash, p_mode, now() + interval '10 minutes')
    ON CONFLICT (user_id_hash) DO UPDATE
    SET mode = EXCLUDED.mode, expires_at = EXCLUDED.expires_at;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_telegram_mode(text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_telegram_mode(text, text) TO service_role;

-- Function to get user mode
CREATE OR REPLACE FUNCTION public.get_telegram_mode(
    p_user_id_hash text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_mode text;
BEGIN
    SELECT mode INTO v_mode
    FROM public.telegram_user_modes
    WHERE user_id_hash = p_user_id_hash
      AND expires_at > now();
    RETURN v_mode;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_telegram_mode(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_telegram_mode(text) TO service_role;

-- Function to clear user mode
CREATE OR REPLACE FUNCTION public.clear_telegram_mode(
    p_user_id_hash text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    DELETE FROM public.telegram_user_modes
    WHERE user_id_hash = p_user_id_hash;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.clear_telegram_mode(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clear_telegram_mode(text) TO service_role;

-- Cleanup expired modes (add to cleanup_expired)
-- Already covered by cleanup_expired which runs hourly