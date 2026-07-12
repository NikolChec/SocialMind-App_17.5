-- ─────────────────────────────────────────────────────────────────────────────
-- SocialMind Testing MVP — Supabase schema
-- Run this in the Supabase SQL Editor (Project → SQL Editor → New query).
--
-- Drops existing tables first (CASCADE) for a clean slate.
-- ID columns are TEXT so both crypto.randomUUID() and legacy fallback IDs work.
-- RLS is intentionally disabled for this MVP pilot.
-- ─────────────────────────────────────────────────────────────────────────────

DROP TABLE IF EXISTS public.testing_mvp_sessions CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;

CREATE TABLE public.students (
  id         text        PRIMARY KEY,
  email      text        NOT NULL,
  name       text        NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE public.testing_mvp_sessions (
  id                   text        PRIMARY KEY,
  student_id           text        REFERENCES public.students(id),
  created_at           timestamptz NOT NULL,
  status               text        NOT NULL,
  onboarding_answers   jsonb,
  assigned_scenario_id text,
  response_text        text,
  used_dont_know       boolean     DEFAULT false,
  completed_at         timestamptz,
  summary_answers      jsonb,
  summary_completed_at timestamptz,
  feedback_viewed_at   timestamptz,
  chat_messages        jsonb
);

-- RLS disabled — anon role has full access for MVP pilot.
-- TODO: enable RLS + auth-scoped policies before production.
ALTER TABLE public.students             DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.testing_mvp_sessions DISABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.students             TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testing_mvp_sessions TO anon;

-- ─────────────────────────────────────────────────────────────────────────────
-- Migration only (if tables already exist and you don't want to drop them):
-- Run this instead of the full script above.
-- ─────────────────────────────────────────────────────────────────────────────
-- ALTER TABLE public.testing_mvp_sessions
--   ADD COLUMN IF NOT EXISTS onboarding_answers jsonb,
--   ADD COLUMN IF NOT EXISTS assigned_scenario_id text,
--   ADD COLUMN IF NOT EXISTS response_text text,
--   ADD COLUMN IF NOT EXISTS used_dont_know boolean DEFAULT false,
--   ADD COLUMN IF NOT EXISTS completed_at timestamptz,
--   ADD COLUMN IF NOT EXISTS summary_answers jsonb,
--   ADD COLUMN IF NOT EXISTS summary_completed_at timestamptz,
--   ADD COLUMN IF NOT EXISTS feedback_viewed_at timestamptz,
--   ADD COLUMN IF NOT EXISTS chat_messages jsonb;
