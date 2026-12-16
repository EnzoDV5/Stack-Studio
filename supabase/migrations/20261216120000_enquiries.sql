-- Stack Studio: enquiries from the website (contact form and project briefs).
--
-- Run once in Supabase → SQL Editor (or `supabase db push`). Safe to run again.
--
-- Security model:
--   - Row Level Security is on. Website visitors (the `anon` role, using the publishable key)
--     may only INSERT, and only the columns the forms fill in. They cannot read, change or
--     delete any row, including their own.
--   - status, notes, id and created_at are set by the database, never by the browser.
--   - A trigger throttles bursts (per email address and overall) so a script can't flood
--     the table. No IP addresses are stored.
--   - The team reads enquiries in the Supabase dashboard for now. The admin app will add an
--     `authenticated` read/update policy for team members in its own migration.

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('contact', 'brief')),
  reference text check (char_length(reference) <= 40),
  path text check (path in ('build', 'existing', 'run', 'develop', 'unsure')),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320 and email like '%_@_%'),
  phone text not null default '' check (char_length(phone) <= 50),
  company text not null default '' check (char_length(company) <= 200),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null default '' check (char_length(message) <= 5000),
  answers jsonb not null default '[]'::jsonb
    check (jsonb_typeof(answers) = 'array' and pg_column_size(answers) <= 60000),
  estimate jsonb
    check (estimate is null or (jsonb_typeof(estimate) = 'object' and pg_column_size(estimate) <= 2000)),
  page text not null default '' check (char_length(page) <= 500),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'quoted', 'won', 'lost', 'archived')),
  notes text not null default ''
);

comment on table public.enquiries is
  'Website enquiries: contact form messages and project briefs. Visitors may insert only.';
comment on column public.enquiries.reference is 'Brief reference quoted to the client, e.g. SS-261216-7K4Q.';
comment on column public.enquiries.answers is 'Brief answers in step order: [[label, value], ...].';
comment on column public.enquiries.status is 'Team pipeline: new, contacted, quoted, won, lost, archived.';

create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);
create index if not exists enquiries_email_created_at_idx on public.enquiries (email, created_at desc);

-- Throttle: at most 3 enquiries per email address in 10 minutes, and 30 overall per minute.
create or replace function public.enquiries_throttle()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.enquiries
    where email = new.email and created_at > now() - interval '10 minutes'
  ) >= 3 then
    raise exception 'Too many enquiries from this address. Please try again later.'
      using errcode = 'P0001';
  end if;

  if (
    select count(*) from public.enquiries
    where created_at > now() - interval '1 minute'
  ) >= 30 then
    raise exception 'Too many enquiries right now. Please try again shortly.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public.enquiries_throttle() from public, anon, authenticated;

drop trigger if exists enquiries_throttle on public.enquiries;
create trigger enquiries_throttle
  before insert on public.enquiries
  for each row execute function public.enquiries_throttle();

-- Privileges: nothing by default, then exactly what each role needs.
alter table public.enquiries enable row level security;

revoke all on table public.enquiries from public, anon, authenticated;
grant insert (kind, reference, path, name, email, phone, company, subject, message, answers, estimate, page)
  on table public.enquiries to anon;
grant all on table public.enquiries to service_role;

drop policy if exists "Website visitors can submit enquiries" on public.enquiries;
create policy "Website visitors can submit enquiries"
  on public.enquiries
  for insert
  to anon
  with check (status = 'new' and notes = '');
