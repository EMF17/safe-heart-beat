ALTER TABLE public.pulse_accounts
  ADD COLUMN IF NOT EXISTS contact_opted_out_email text,
  ADD COLUMN IF NOT EXISTS contact_opted_out_at timestamptz,
  ADD COLUMN IF NOT EXISTS contact_optout_notified_at timestamptz;

CREATE TABLE public.pulse_stop_tokens (
  token_hash text PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES public.pulse_accounts(id) ON DELETE CASCADE,
  email_lower text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);
CREATE INDEX pulse_stop_tokens_account_idx ON public.pulse_stop_tokens(account_id);
GRANT ALL ON public.pulse_stop_tokens TO service_role;
REVOKE ALL ON public.pulse_stop_tokens FROM anon, authenticated;
ALTER TABLE public.pulse_stop_tokens ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.pulse_misuse_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid REFERENCES public.pulse_accounts(id) ON DELETE SET NULL,
  reporter_email text NOT NULL,
  details text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.pulse_misuse_reports TO service_role;
REVOKE ALL ON public.pulse_misuse_reports FROM anon, authenticated;
ALTER TABLE public.pulse_misuse_reports ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.pulse_overdue_accounts(_limit integer DEFAULT 100)
 RETURNS TABLE(id uuid)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.id FROM public.pulse_accounts a
  WHERE a.last_checkin IS NOT NULL
    AND a.alert_state <> 'alerted'
    AND a.contact_confirmed_email IS NOT NULL
    AND lower(a.contact_confirmed_email) = lower(trim(a.contact_email))
    AND (a.contact_opted_out_email IS NULL OR a.contact_opted_out_email <> lower(trim(a.contact_email)))
    AND NOT EXISTS (SELECT 1 FROM public.pulse_email_suppressions s WHERE s.email_lower = lower(trim(a.contact_email)))
    AND (a.paused_until IS NULL OR a.paused_until < now())
    AND a.last_checkin + make_interval(secs => (a.interval_ms * 2) / 1000.0) < now()
    AND a.last_checkin > now() - interval '30 days'
    AND NOT EXISTS (
      SELECT 1 FROM public.pulse_alert_deliveries d
      WHERE d.account_id = a.id AND d.channel = 'email'
        AND d.checkin_key = 'missed-' || floor(extract(epoch FROM a.last_checkin) * 1000)::bigint::text
        AND NOT (d.status = 'failed' AND d.attempts < 5 AND (d.next_attempt_at IS NULL OR d.next_attempt_at <= now()))
        AND NOT (d.status = 'sending' AND d.attempts < 5 AND d.updated_at < now() - interval '15 minutes')
    )
  ORDER BY a.last_checkin
  LIMIT _limit;
$function$;
REVOKE EXECUTE ON FUNCTION public.pulse_overdue_accounts(integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pulse_overdue_accounts(integer) TO service_role;