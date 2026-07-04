-- Run this in the Supabase SQL editor to set up the database schema.

create extension if not exists "uuid-ossp";

-- ─── Tables ────────────────────────────────────────────────────────────────────

create table groups (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  owner_id        uuid not null references auth.users(id) on delete cascade,
  payout_currency text not null default 'EUR',
  invite_code     text not null unique default substr(md5(random()::text), 1, 8),
  is_settled      boolean not null default false,
  created_at      timestamptz not null default now()
);

create table group_members (
  id           uuid primary key default uuid_generate_v4(),
  group_id     uuid not null references groups(id) on delete cascade,
  user_id      uuid references auth.users(id) on delete set null,
  display_name text not null,
  joined_at    timestamptz not null default now(),
  unique(group_id, user_id)
);

create table expenses (
  id                  uuid primary key default uuid_generate_v4(),
  group_id            uuid not null references groups(id) on delete cascade,
  paid_by_member_id   uuid not null references group_members(id),
  description         text not null,
  amount              numeric(12,2) not null,
  currency            text not null,
  exchange_rate       numeric(12,6) not null default 1,
  converted_amount    numeric(12,2) not null,
  date                date not null default current_date,
  created_at          timestamptz not null default now()
);

create table expense_participants (
  expense_id  uuid not null references expenses(id) on delete cascade,
  member_id   uuid not null references group_members(id) on delete cascade,
  primary key (expense_id, member_id)
);

create table adjustments (
  id               uuid primary key default uuid_generate_v4(),
  group_id         uuid not null references groups(id) on delete cascade,
  from_member_id   uuid not null references group_members(id),
  to_member_id     uuid not null references group_members(id),
  amount           numeric(12,2) not null,
  note             text,
  created_at       timestamptz not null default now()
);

-- ─── Row Level Security ────────────────────────────────────────────────────────

alter table groups              enable row level security;
alter table group_members       enable row level security;
alter table expenses            enable row level security;
alter table expense_participants enable row level security;
alter table adjustments         enable row level security;

-- Helper: check if the current user is a member of a group
create or replace function is_group_member(gid uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from group_members
    where group_id = gid and user_id = auth.uid()
  )
$$;

-- groups
create policy "groups: owner can read"     on groups for select using (owner_id = auth.uid());
create policy "groups: members can read"   on groups for select using (is_group_member(id));
create policy "groups: owner can insert"   on groups for insert with check (owner_id = auth.uid());
create policy "groups: owner can update"   on groups for update using (owner_id = auth.uid());

-- group_members
create policy "members: group members can read" on group_members for select using (is_group_member(group_id));
create policy "members: anyone authed can insert" on group_members for insert with check (true);

-- expenses
create policy "expenses: members can read"   on expenses for select using (is_group_member(group_id));
create policy "expenses: members can insert" on expenses for insert with check (is_group_member(group_id));
create policy "expenses: members can delete" on expenses for delete using (is_group_member(group_id));

-- expense_participants
create policy "exp_part: members can read" on expense_participants for select
  using (exists (select 1 from expenses e where e.id = expense_id and is_group_member(e.group_id)));
create policy "exp_part: members can insert" on expense_participants for insert
  with check (exists (select 1 from expenses e where e.id = expense_id and is_group_member(e.group_id)));
create policy "exp_part: members can delete" on expense_participants for delete
  using (exists (select 1 from expenses e where e.id = expense_id and is_group_member(e.group_id)));

-- adjustments
create policy "adj: members can read"   on adjustments for select using (is_group_member(group_id));
create policy "adj: members can insert" on adjustments for insert with check (is_group_member(group_id));
create policy "adj: members can delete" on adjustments for delete using (is_group_member(group_id));
