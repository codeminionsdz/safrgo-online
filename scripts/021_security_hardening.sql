-- SAFRGO security hardening migration
-- Apply after the existing schema migrations.

-- Core integrity constraints
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_email_unique'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_email_unique UNIQUE (email);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'agencies_owner_unique'
      AND conrelid = 'public.agencies'::regclass
  ) THEN
    ALTER TABLE public.agencies
      ADD CONSTRAINT agencies_owner_unique UNIQUE (owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'agencies_slug_unique'
      AND conrelid = 'public.agencies'::regclass
  ) THEN
    ALTER TABLE public.agencies
      ADD CONSTRAINT agencies_slug_unique UNIQUE (slug);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'saved_offers_unique'
      AND conrelid = 'public.saved_offers'::regclass
  ) THEN
    ALTER TABLE public.saved_offers
      ADD CONSTRAINT saved_offers_unique UNIQUE (user_id, offer_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'followed_agencies_unique'
      AND conrelid = 'public.followed_agencies'::regclass
  ) THEN
    ALTER TABLE public.followed_agencies
      ADD CONSTRAINT followed_agencies_unique UNIQUE (user_id, agency_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'conversation_participants_unique'
      AND conrelid = 'public.conversation_participants'::regclass
  ) THEN
    ALTER TABLE public.conversation_participants
      ADD CONSTRAINT conversation_participants_unique UNIQUE (conversation_id, user_id);
  END IF;
END $$;

-- Useful indexes
CREATE INDEX IF NOT EXISTS agencies_status_idx ON public.agencies (status);
CREATE INDEX IF NOT EXISTS agencies_subscription_status_idx ON public.agencies (subscription_status);
CREATE INDEX IF NOT EXISTS agencies_verified_idx ON public.agencies (verified);
CREATE INDEX IF NOT EXISTS agencies_owner_id_idx ON public.agencies (owner_id);

CREATE INDEX IF NOT EXISTS offers_agency_id_idx ON public.offers (agency_id);
CREATE INDEX IF NOT EXISTS offers_active_featured_idx ON public.offers (active, featured);
CREATE INDEX IF NOT EXISTS offers_category_idx ON public.offers (category);
CREATE INDEX IF NOT EXISTS offers_created_at_idx ON public.offers (created_at DESC);

CREATE INDEX IF NOT EXISTS messages_conversation_created_idx ON public.messages (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS messages_sender_idx ON public.messages (sender_id);

CREATE INDEX IF NOT EXISTS conversation_participants_user_idx ON public.conversation_participants (user_id);
CREATE INDEX IF NOT EXISTS conversation_participants_conversation_idx ON public.conversation_participants (conversation_id);

-- Add media metadata fields if they do not already exist
ALTER TABLE public.agencies
  ADD COLUMN IF NOT EXISTS logo_key text,
  ADD COLUMN IF NOT EXISTS logo_bucket text,
  ADD COLUMN IF NOT EXISTS logo_metadata jsonb,
  ADD COLUMN IF NOT EXISTS cover_image_key text,
  ADD COLUMN IF NOT EXISTS cover_image_bucket text,
  ADD COLUMN IF NOT EXISTS cover_image_metadata jsonb,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'none';

ALTER TABLE public.offers
  ADD COLUMN IF NOT EXISTS image_key text,
  ADD COLUMN IF NOT EXISTS image_bucket text,
  ADD COLUMN IF NOT EXISTS image_metadata jsonb;

-- Safe admin helper
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- RLS hardening for agencies
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS agencies_select_all ON public.agencies;
DROP POLICY IF EXISTS agencies_update_own ON public.agencies;
DROP POLICY IF EXISTS agencies_insert_new ON public.agencies;

CREATE POLICY agencies_select_public
  ON public.agencies
  FOR SELECT
  USING (status = 'active' OR auth.uid() = owner_id OR public.is_admin_user());

CREATE POLICY agencies_insert_owner
  ON public.agencies
  FOR INSERT
  WITH CHECK (auth.uid() = owner_id OR public.is_admin_user());

CREATE POLICY agencies_update_owner
  ON public.agencies
  FOR UPDATE
  USING (auth.uid() = owner_id OR public.is_admin_user())
  WITH CHECK (auth.uid() = owner_id OR public.is_admin_user());

-- RLS hardening for offers
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS offers_select_public ON public.offers;
DROP POLICY IF EXISTS offers_insert_owner ON public.offers;
DROP POLICY IF EXISTS offers_update_owner ON public.offers;

CREATE POLICY offers_select_public
  ON public.offers
  FOR SELECT
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = offers.agency_id
        AND agencies.status = 'active'
        AND agencies.subscription_status = 'active'
    )
  );

CREATE POLICY offers_insert_owner
  ON public.offers
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = offers.agency_id
        AND agencies.owner_id = auth.uid()
    )
  );

CREATE POLICY offers_update_owner
  ON public.offers
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = offers.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = offers.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

-- Followers / saved offers
ALTER TABLE public.saved_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.followed_agencies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS saved_offers_select_own ON public.saved_offers;
DROP POLICY IF EXISTS saved_offers_insert_own ON public.saved_offers;
DROP POLICY IF EXISTS saved_offers_delete_own ON public.saved_offers;
DROP POLICY IF EXISTS followed_agencies_select_own ON public.followed_agencies;
DROP POLICY IF EXISTS followed_agencies_insert_own ON public.followed_agencies;
DROP POLICY IF EXISTS followed_agencies_delete_own ON public.followed_agencies;

CREATE POLICY saved_offers_select_own ON public.saved_offers FOR SELECT USING (user_id = auth.uid());
CREATE POLICY saved_offers_insert_own ON public.saved_offers FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY saved_offers_delete_own ON public.saved_offers FOR DELETE USING (user_id = auth.uid());

CREATE POLICY followed_agencies_select_own ON public.followed_agencies FOR SELECT USING (user_id = auth.uid());
CREATE POLICY followed_agencies_insert_own ON public.followed_agencies FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY followed_agencies_delete_own ON public.followed_agencies FOR DELETE USING (user_id = auth.uid());

-- Messaging RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversation participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can view conversation participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON public.messages;

CREATE POLICY conversations_select_participants
  ON public.conversations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.conversation_participants cp
      WHERE cp.conversation_id = conversations.id
        AND cp.user_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY conversations_insert_authenticated
  ON public.conversations
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL OR public.is_admin_user());

CREATE POLICY conversation_participants_select_participants
  ON public.conversation_participants
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.conversation_participants cp
      WHERE cp.conversation_id = conversation_participants.conversation_id
        AND cp.user_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY conversation_participants_insert_authenticated
  ON public.conversation_participants
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL OR public.is_admin_user());

CREATE POLICY messages_select_participants
  ON public.messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
        AND cp.user_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY messages_insert_participants
  ON public.messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
        AND cp.user_id = auth.uid()
    )
    OR public.is_admin_user()
  );

-- Subscription and verification review data
ALTER TABLE public.subscription_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS subscription_requests_select_own ON public.subscription_requests;
DROP POLICY IF EXISTS subscription_requests_insert_own ON public.subscription_requests;
DROP POLICY IF EXISTS verification_requests_select_own ON public.verification_requests;
DROP POLICY IF EXISTS verification_requests_insert_own ON public.verification_requests;
DROP POLICY IF EXISTS subscription_history_select_own ON public.subscription_history;

CREATE POLICY subscription_requests_select_own
  ON public.subscription_requests
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = subscription_requests.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY subscription_requests_insert_own
  ON public.subscription_requests
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = subscription_requests.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY verification_requests_select_own
  ON public.verification_requests
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = verification_requests.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY verification_requests_insert_own
  ON public.verification_requests
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = verification_requests.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY subscription_history_select_own
  ON public.subscription_history
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = subscription_history.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

CREATE POLICY subscription_history_insert_own
  ON public.subscription_history
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.agencies
      WHERE agencies.id = subscription_history.agency_id
        AND agencies.owner_id = auth.uid()
    )
    OR public.is_admin_user()
  );

