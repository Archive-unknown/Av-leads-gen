create table public.candidate_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 150),
  phone text, location text, travel text, driving_licence text,
  path text, years_experience text, target_role text, qualifications text,
  specialisms text[] not null default '{}', technologies text[] not null default '{}',
  skills_detail text, work text, availability text, bio text,
  photo_path text, profile_complete boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.candidate_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.candidate_profiles(user_id) on delete set null,
  name text not null, email text not null, phone text, location text,
  experience text, work text, training_interest boolean not null default false,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','reviewed','contacted','closed')),
  shortlisted boolean not null default false, admin_notes text,
  created_at timestamptz not null default now()
);
create index candidate_leads_user_idx on public.candidate_leads(user_id);
create index candidate_leads_status_idx on public.candidate_leads(status,created_at desc);
create table public.business_enquiries (
  id uuid primary key default gen_random_uuid(),
  company text not null, contact_name text not null, email text not null, phone text,
  location text, project_type text, details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new','reviewed','contacted','closed')),
  admin_notes text, created_at timestamptz not null default now()
);
create index business_enquiries_status_idx on public.business_enquiries(status,created_at desc);
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email))), unique(email),
  status text not null default 'pending' check (status in ('pending','active','unsubscribed')),
  consent_at timestamptz not null, confirmed_at timestamptz, unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.newsletter_editions (
  id uuid primary key default gen_random_uuid(), subject text not null,
  content text not null, status text not null default 'draft' check (status in ('draft','approved','sent')),
  scheduled_at timestamptz, sent_at timestamptz, created_at timestamptz not null default now()
);
create table public.site_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view','signup_complete','candidate_registration','business_enquiry','newsletter_signup')),
  session_id uuid, page_path text not null check (left(page_path,1) = '/' and char_length(page_path) <= 200 and position('?' in page_path) = 0),
  traffic_source text check (traffic_source in ('direct','search','social','referral','other')),
  device_type text check (device_type in ('mobile','tablet','desktop','other')),
  occurred_at timestamptz not null default now()
);
create index site_events_occurred_idx on public.site_events(occurred_at desc);
create table public.lead_notifications (
  id uuid primary key default gen_random_uuid(),
  candidate_lead_id uuid references public.candidate_leads(id) on delete cascade,
  business_enquiry_id uuid references public.business_enquiries(id) on delete cascade,
  check (num_nonnulls(candidate_lead_id,business_enquiry_id) = 1),
  unique(candidate_lead_id), unique(business_enquiry_id),
  status text not null default 'pending' check (status in ('pending','sending','sent','failed')),
  attempts integer not null default 0 check (attempts >= 0),
  read_at timestamptz, sent_at timestamptz, created_at timestamptz not null default now()
);
alter table public.candidate_profiles enable row level security;
alter table public.candidate_leads enable row level security;
alter table public.business_enquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_editions enable row level security;
alter table public.site_events enable row level security;
alter table public.lead_notifications enable row level security;
revoke all on public.candidate_profiles, public.candidate_leads, public.business_enquiries, public.newsletter_subscribers, public.newsletter_editions, public.site_events, public.lead_notifications from public, anon, authenticated;
grant select,insert,update on public.candidate_profiles to authenticated;
grant all on public.candidate_profiles, public.candidate_leads, public.business_enquiries, public.newsletter_subscribers, public.newsletter_editions, public.site_events, public.lead_notifications to service_role;
grant usage,select on sequence public.site_events_id_seq to service_role;
create policy candidate_profile_read_own on public.candidate_profiles for select to authenticated using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy candidate_profile_insert_own on public.candidate_profiles for insert to authenticated with check ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy candidate_profile_update_own on public.candidate_profiles for update to authenticated using ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false) with check ((select auth.uid()) = user_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);

