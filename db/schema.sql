CREATE TABLE IF NOT EXISTS public.plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title varchar(64) NOT NULL,
 inputs jsonb NOT NULL,
 saved timestamptz NOT NULL DEFAULT now()
);
