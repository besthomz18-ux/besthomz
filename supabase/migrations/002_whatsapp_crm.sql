-- WhatsApp CRM and automation module

create table public.whatsapp_accounts (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'WhatsApp',
  phone_number text,
  status text not null default 'disconnected'
    check (status in ('connected','connecting','disconnected','authentication_failed','reconnecting')),
  is_active boolean not null default false,
  last_connected_at timestamptz,
  last_disconnected_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_accounts_set_updated_at before update on public.whatsapp_accounts
for each row execute function public.set_updated_at();

create table public.whatsapp_sessions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.whatsapp_accounts(id) on delete cascade,
  session_key text not null unique,
  status text not null default 'disconnected',
  qr_payload text,
  auth_state jsonb,
  last_qr_at timestamptz,
  last_authenticated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_sessions_set_updated_at before update on public.whatsapp_sessions
for each row execute function public.set_updated_at();

create table public.whatsapp_customers (
  id uuid primary key default gen_random_uuid(),
  normalized_phone text not null,
  display_phone text,
  name text,
  consent_status text not null default 'unknown'
    check (consent_status in ('unknown','pending','opted_in','opted_out')),
  consent_recorded_at timestamptz,
  source text,
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (normalized_phone)
);
create trigger whatsapp_customers_set_updated_at before update on public.whatsapp_customers
for each row execute function public.set_updated_at();

create table public.whatsapp_enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.whatsapp_customers(id) on delete cascade,
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  source text not null default 'whatsapp',
  status text not null default 'New'
    check (status in ('New','Contacted','Interested','Follow-up Required','Converted','Not Interested')),
  assigned_to uuid references auth.users(id) on delete set null,
  last_message text,
  last_contacted_at timestamptz,
  next_followup_at timestamptz,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_enquiries_set_updated_at before update on public.whatsapp_enquiries
for each row execute function public.set_updated_at();

create table public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  customer_id uuid references public.whatsapp_customers(id) on delete set null,
  enquiry_id uuid references public.whatsapp_enquiries(id) on delete set null,
  remote_id text,
  direction text not null check (direction in ('inbound','outbound')),
  body text not null default '',
  delivery_status text not null default 'received'
    check (delivery_status in ('received','pending','sent','delivered','read','failed','skipped')),
  error text,
  is_auto_reply boolean not null default false,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index whatsapp_messages_remote_unique on public.whatsapp_messages(remote_id) where remote_id is not null;
create index whatsapp_messages_enquiry_created_idx on public.whatsapp_messages(enquiry_id, created_at desc);

create table public.whatsapp_auto_reply_settings (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.whatsapp_accounts(id) on delete cascade,
  enabled boolean not null default true,
  welcome_message text not null default 'Hello! Thank you for contacting us. We have received your enquiry. Our team will get back to you shortly.',
  keyword_replies jsonb not null default '[]'::jsonb,
  duplicate_window_minutes integer not null default 60,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (account_id)
);
create trigger whatsapp_auto_reply_settings_set_updated_at before update on public.whatsapp_auto_reply_settings
for each row execute function public.set_updated_at();

create table public.whatsapp_followups (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.whatsapp_customers(id) on delete cascade,
  enquiry_id uuid references public.whatsapp_enquiries(id) on delete cascade,
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  status text not null default 'pending'
    check (status in ('pending','processing','sent','failed','cancelled','skipped')),
  message text not null,
  attempt_count integer not null default 0,
  retry_limit integer not null default 3,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_followups_set_updated_at before update on public.whatsapp_followups
for each row execute function public.set_updated_at();
create index whatsapp_followups_due_idx on public.whatsapp_followups(status, scheduled_at);

create table public.whatsapp_message_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  body text not null,
  category text not null default 'general',
  variables jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_message_templates_set_updated_at before update on public.whatsapp_message_templates
for each row execute function public.set_updated_at();

create table public.whatsapp_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  template_id uuid references public.whatsapp_message_templates(id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft','scheduled','running','paused','completed','cancelled','failed')),
  interval_seconds integer not null default 30,
  sending_start_hour integer,
  sending_end_hour integer,
  total_contacts integer not null default 0,
  valid_contacts integer not null default 0,
  invalid_contacts integer not null default 0,
  duplicate_contacts integer not null default 0,
  skipped_contacts integer not null default 0,
  sent_contacts integer not null default 0,
  failed_contacts integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_campaigns_set_updated_at before update on public.whatsapp_campaigns
for each row execute function public.set_updated_at();

create table public.whatsapp_campaign_contacts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.whatsapp_campaigns(id) on delete cascade,
  customer_id uuid references public.whatsapp_customers(id) on delete set null,
  customer_name text,
  phone text not null,
  normalized_phone text,
  message text,
  consent text not null default 'unknown',
  status text not null default 'pending'
    check (status in ('pending','processing','sent','failed','skipped','cancelled')),
  error text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger whatsapp_campaign_contacts_set_updated_at before update on public.whatsapp_campaign_contacts
for each row execute function public.set_updated_at();
create index whatsapp_campaign_contacts_campaign_status_idx on public.whatsapp_campaign_contacts(campaign_id, status);

create table public.whatsapp_import_history (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  campaign_id uuid references public.whatsapp_campaigns(id) on delete set null,
  total_rows integer not null default 0,
  valid_rows integer not null default 0,
  invalid_rows integer not null default 0,
  duplicate_rows integer not null default 0,
  skipped_rows integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.whatsapp_activity_logs (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.whatsapp_accounts(id) on delete set null,
  event text not null,
  level text not null default 'info'
    check (level in ('debug','info','warn','error')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index whatsapp_activity_logs_created_idx on public.whatsapp_activity_logs(created_at desc);

create table public.whatsapp_global_settings (
  id integer primary key default 1 check (id = 1),
  followups_enabled boolean not null default true,
  followup_interval_days integer not null default 7,
  followup_message text not null default 'Hello! We are following up regarding your previous enquiry. Are you still interested? We would be happy to assist you.',
  sending_start_hour integer not null default 9,
  sending_end_hour integer not null default 21,
  retry_limit integer not null default 3,
  campaign_interval_seconds integer not null default 30,
  notification_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger whatsapp_global_settings_set_updated_at before update on public.whatsapp_global_settings
for each row execute function public.set_updated_at();
insert into public.whatsapp_global_settings(id) values (1) on conflict (id) do nothing;

alter table public.whatsapp_accounts enable row level security;
alter table public.whatsapp_sessions enable row level security;
alter table public.whatsapp_customers enable row level security;
alter table public.whatsapp_enquiries enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.whatsapp_auto_reply_settings enable row level security;
alter table public.whatsapp_followups enable row level security;
alter table public.whatsapp_message_templates enable row level security;
alter table public.whatsapp_campaigns enable row level security;
alter table public.whatsapp_campaign_contacts enable row level security;
alter table public.whatsapp_import_history enable row level security;
alter table public.whatsapp_activity_logs enable row level security;
alter table public.whatsapp_global_settings enable row level security;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'whatsapp_accounts','whatsapp_sessions','whatsapp_customers','whatsapp_enquiries',
    'whatsapp_messages','whatsapp_auto_reply_settings','whatsapp_followups',
    'whatsapp_message_templates','whatsapp_campaigns','whatsapp_campaign_contacts',
    'whatsapp_import_history','whatsapp_activity_logs','whatsapp_global_settings'
  ] loop
    execute format(
      'create policy %I_staff_all on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())',
      table_name || '_staff_all', table_name
    );
  end loop;
end $$;
