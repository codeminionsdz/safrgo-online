-- PHASE: Marketplace Intelligence Foundation
-- SAFRGO production-grade structures for analytics, trust, discovery, leads, growth, and enterprise auditability

begin;

-- ------------------------------------------------------------
-- 1) Agency intelligence + trust extensions
-- ------------------------------------------------------------
alter table public.agencies
  add column if not exists trust_score numeric(5,2) not null default 0,
  add column if not exists verification_level text not null default 'none' check (verification_level in ('none', 'basic', 'verified', 'premium')),
  add column if not exists reliability_score numeric(5,2) not null default 0,
  add column if not exists profile_strength_score integer not null default 0,
  add column if not exists avg_response_minutes integer,
  add column if not exists last_active_at timestamptz,
  add column if not exists premium_badge boolean not null default false,
  add column if not exists reliable_badge boolean not null default false,
  add column if not exists active_badge boolean not null default false;

-- ------------------------------------------------------------
-- 2) Unified analytics event stream
-- ------------------------------------------------------------
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  agency_id uuid references public.agencies(id) on delete cascade,
  offer_id uuid references public.offers(id) on delete cascade,
  inquiry_id uuid,
  booking_request_id uuid,
  session_id text,
  source_channel text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_agency_created_at on public.analytics_events(agency_id, created_at desc);
create index if not exists idx_analytics_events_offer_created_at on public.analytics_events(offer_id, created_at desc);
create index if not exists idx_analytics_events_event_type_created_at on public.analytics_events(event_type, created_at desc);

-- ------------------------------------------------------------
-- 3) Performance daily rollups
-- ------------------------------------------------------------
create table if not exists public.agency_daily_metrics (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  metric_date date not null,
  profile_views integer not null default 0,
  offer_views integer not null default 0,
  inquiries_count integer not null default 0,
  converted_inquiries_count integer not null default 0,
  bookings_requested_count integer not null default 0,
  leads_count integer not null default 0,
  engagement_score numeric(8,2) not null default 0,
  traffic_sources jsonb not null default '{}'::jsonb,
  top_offers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(agency_id, metric_date)
);

create index if not exists idx_agency_daily_metrics_agency_date on public.agency_daily_metrics(agency_id, metric_date desc);

-- ------------------------------------------------------------
-- 4) Profile optimization and growth insights
-- ------------------------------------------------------------
create table if not exists public.agency_profile_insights (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null unique references public.agencies(id) on delete cascade,
  completion_score integer not null default 0,
  verification_score integer not null default 0,
  trust_indicator_score integer not null default 0,
  missing_sections text[] not null default '{}',
  missing_media text[] not null default '{}',
  low_performing_offer_ids uuid[] not null default '{}',
  optimization_suggestions jsonb not null default '[]'::jsonb,
  visibility_improvement_tips jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 5) Reputation system architecture
-- ------------------------------------------------------------
create table if not exists public.agency_reviews (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  traveler_id uuid not null references public.profiles(id) on delete cascade,
  offer_id uuid references public.offers(id) on delete set null,
  booking_reference text,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text,
  status text not null default 'published' check (status in ('published', 'hidden', 'pending_moderation', 'flagged')),
  helpful_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_agency_reviews_agency_status on public.agency_reviews(agency_id, status, created_at desc);

create table if not exists public.review_reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.agency_reviews(id) on delete cascade,
  reporter_profile_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'under_review', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.review_moderation_actions (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.agency_reviews(id) on delete cascade,
  report_id uuid references public.review_reports(id) on delete set null,
  moderator_id uuid references public.profiles(id) on delete set null,
  action_type text not null check (action_type in ('hide', 'publish', 'warn', 'delete', 'restore', 'note')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.review_disputes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.agency_reviews(id) on delete cascade,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  raised_by uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  evidence jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'investigating', 'resolved_for_agency', 'resolved_for_traveler', 'closed')),
  resolution_notes text,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 6) Lead + booking request architecture
-- ------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  traveler_id uuid references public.profiles(id) on delete set null,
  offer_id uuid references public.offers(id) on delete set null,
  traveler_name text,
  traveler_email text,
  traveler_phone text,
  message text not null,
  source_channel text,
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'won', 'lost', 'archived')),
  converted_to_booking boolean not null default false,
  first_response_at timestamptz,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inquiries_agency_status_created_at on public.inquiries(agency_id, status, created_at desc);

create table if not exists public.inquiry_activity (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  actor_profile_id uuid references public.profiles(id) on delete set null,
  activity_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid references public.inquiries(id) on delete set null,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  traveler_id uuid references public.profiles(id) on delete set null,
  offer_id uuid references public.offers(id) on delete set null,
  check_in_date date,
  check_out_date date,
  travelers_count integer,
  notes text,
  total_estimated_amount numeric(12,2),
  currency text not null default 'DZD',
  lifecycle_state text not null default 'request_received' check (
    lifecycle_state in (
      'request_received',
      'agency_reviewing',
      'quoted',
      'traveler_confirmed',
      'payment_pending',
      'escrow_pending',
      'booked',
      'fulfilled',
      'canceled',
      'disputed',
      'refunded'
    )
  ),
  payment_provider_ref text,
  escrow_ref text,
  payment_integration_ready boolean not null default true,
  escrow_integration_ready boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_booking_requests_agency_state_created_at on public.booking_requests(agency_id, lifecycle_state, created_at desc);

-- ------------------------------------------------------------
-- 7) Discovery + recommendation hooks
-- ------------------------------------------------------------
create table if not exists public.discovery_signals (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  destination text,
  category text,
  offer_type text,
  signal_type text not null check (signal_type in ('view', 'save', 'share', 'inquiry', 'booking', 'search', 'filter')),
  signal_strength numeric(8,2) not null default 1,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_discovery_signals_profile_created_at on public.discovery_signals(profile_id, created_at desc);
create index if not exists idx_discovery_signals_destination_created_at on public.discovery_signals(destination, created_at desc);

create table if not exists public.trending_destinations_daily (
  id uuid primary key default gen_random_uuid(),
  metric_date date not null,
  destination text not null,
  score numeric(10,2) not null default 0,
  total_views integer not null default 0,
  total_inquiries integer not null default 0,
  growth_rate numeric(8,2) not null default 0,
  created_at timestamptz not null default now(),
  unique(metric_date, destination)
);

create table if not exists public.featured_offer_signals (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers(id) on delete cascade,
  score numeric(10,2) not null default 0,
  trend_delta numeric(10,2) not null default 0,
  quality_score numeric(10,2) not null default 0,
  conversion_score numeric(10,2) not null default 0,
  trust_score numeric(10,2) not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique(offer_id)
);

-- ------------------------------------------------------------
-- 8) Growth loops: referrals + invitations
-- ------------------------------------------------------------
create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  owner_profile_id uuid not null references public.profiles(id) on delete cascade,
  code text not null unique,
  role_scope text not null default 'all' check (role_scope in ('traveler', 'agency', 'all')),
  is_active boolean not null default true,
  usage_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.referral_events (
  id uuid primary key default gen_random_uuid(),
  referral_code_id uuid not null references public.referral_codes(id) on delete cascade,
  inviter_profile_id uuid references public.profiles(id) on delete set null,
  invited_profile_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('invite_sent', 'signup_completed', 'first_inquiry', 'first_booking')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_referral_events_code_created_at on public.referral_events(referral_code_id, created_at desc);

create table if not exists public.agency_invitations (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  inviter_profile_id uuid not null references public.profiles(id) on delete cascade,
  invitee_email text not null,
  invite_token text not null unique,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 9) Enterprise audit + retries
-- ------------------------------------------------------------
create table if not exists public.platform_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_profile_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  action text not null,
  target_type text,
  target_id uuid,
  old_values jsonb,
  new_values jsonb,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_platform_audit_log_target on public.platform_audit_log(target_type, target_id, created_at desc);

create table if not exists public.operation_retries (
  id uuid primary key default gen_random_uuid(),
  operation_name text not null,
  operation_key text not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'succeeded', 'failed')),
  attempts integer not null default 0,
  last_error text,
  payload jsonb not null default '{}'::jsonb,
  next_retry_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(operation_name, operation_key)
);

commit;
