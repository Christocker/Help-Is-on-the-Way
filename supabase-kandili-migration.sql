-- ============================================
-- Project Kandili - database update
-- Run this once in the Supabase SQL Editor, after the new version of the site
-- is live. Safe to run again. It does not change or delete any records.
-- ============================================

-- 1) Clients could create appointments with any status or schedule by calling
--    the database directly. New requests must start as "submitted".
DROP POLICY IF EXISTS "Clients can create their own appointments" ON public.appointments;
CREATE POLICY "Clients can create their own appointments"
  ON public.appointments FOR INSERT
  WITH CHECK (
    client_id = auth.uid()
    AND status = 'submitted'
    AND requested_date IS NULL
    AND requested_time IS NULL
    AND admin_notes IS NULL
    AND argao_reference IS NULL
  );

-- 2) Clients could read the staff-only notes on their own appointments.
--    Staff pages read these through the server instead.
REVOKE SELECT ON public.appointments FROM anon, authenticated;
GRANT SELECT (
  id, client_id, category_id, event_id, requested_date, requested_time,
  status, client_notes, created_at, updated_at
) ON public.appointments TO authenticated;

-- 3) A new profile can only be a client profile.
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id AND role = 'client');

-- 4) Storage for category and event photos.
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 5) The sign-up trigger in supabase-schema.sql and supabase-fix-data.sql had a
--    mistake that made every sign-up with a last name fail.
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  meta JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  full_name_value TEXT;
BEGIN
  -- concat_ws skips the parts that are missing.
  full_name_value := concat_ws(
    ' ',
    NULLIF(meta->>'first_name', ''),
    NULLIF(meta->>'middle_name', ''),
    NULLIF(meta->>'last_name', '')
  );
  IF full_name_value = '' THEN
    full_name_value := COALESCE(NULLIF(meta->>'full_name', ''), NEW.email);
  END IF;

  INSERT INTO public.profiles (id, full_name, email, contact_number, role)
  VALUES (
    NEW.id,
    full_name_value,
    NEW.email,
    NULLIF(meta->>'contact_number', ''),
    'client'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
