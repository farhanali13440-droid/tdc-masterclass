CREATE TABLE IF NOT EXISTS public.giveaway_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign text NOT NULL DEFAULT 'tdc-90-day-program',
  full_name text NOT NULL,
  whatsapp text NOT NULL,
  whatsapp_normalized text NOT NULL,
  city text NOT NULL,
  age integer,
  gender text,
  diabetes_type text NOT NULL,
  diabetes_duration text NOT NULL,
  medication text NOT NULL,
  hba1c text NOT NULL DEFAULT 'Yaad nahi',
  last_sugar_reading text,
  biggest_challenges text[] NOT NULL DEFAULT '{}',
  commitment text NOT NULL,
  why_select_you text NOT NULL,
  join_if_not_winner text NOT NULL,
  consent boolean NOT NULL DEFAULT true,
  source_url text,
  utm jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT giveaway_applications_campaign_whatsapp_key UNIQUE (campaign, whatsapp_normalized)
);

GRANT ALL ON public.giveaway_applications TO service_role;
REVOKE ALL ON public.giveaway_applications FROM anon, authenticated;

ALTER TABLE public.giveaway_applications ENABLE ROW LEVEL SECURITY;
