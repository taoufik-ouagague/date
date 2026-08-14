/*
# Create date_responses table (single-tenant, no auth)

## Purpose
Stores Asmae's dating invitation responses so the sender can view them
from a hidden admin panel. This is a single-tenant app with no sign-in —
the anon-key frontend writes the response, and the admin panel reads them.

## New Tables
- `date_responses`
  - `id` (uuid, primary key)
  - `recipient_name` (text, not null) — name of the person invited (e.g. "Asmae")
  - `accepted` (boolean, not null, default true) — whether they said yes
  - `when_pref` (text) — their choice for when to meet
  - `activity_pref` (text) — their choice for what to do
  - `vibe_pref` (text) — their choice for date vibe
  - `created_at` (timestamptz, default now()) — when the response was submitted

## Security
- Enable RLS on `date_responses`.
- Allow anon + authenticated CRUD because this is a single-tenant app
  with no sign-in. The data is intentionally public/shared between
  the invitation page and the admin panel.
*/

CREATE TABLE IF NOT EXISTS date_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_name text NOT NULL DEFAULT 'Asmae',
  accepted boolean NOT NULL DEFAULT true,
  when_pref text,
  activity_pref text,
  vibe_pref text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE date_responses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_responses" ON date_responses;
CREATE POLICY "anon_select_responses" ON date_responses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_responses" ON date_responses;
CREATE POLICY "anon_insert_responses" ON date_responses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_responses" ON date_responses;
CREATE POLICY "anon_update_responses" ON date_responses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_responses" ON date_responses;
CREATE POLICY "anon_delete_responses" ON date_responses FOR DELETE
  TO anon, authenticated USING (true);
