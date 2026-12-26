-- Tomotabi: tables. Money is whole yen, so every amount is an integer.
-- Rules about who may do what are in the next files. Nothing is open by default.

alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres revoke execute on functions from public;

create schema if not exists private;
revoke all on schema private from public;

-- What a group sees of a person. No link to auth.users: when an account is deleted the row
-- stays as "Former traveler", so old trips and costs still add up.
create table public.profiles (
  id uuid primary key,
  name text not null default '' check (char_length(name) <= 40),
  slot smallint not null default 1 check (slot between 1 and 8),
  food_needs text[] not null default '{}' check (cardinality(food_needs) <= 20),
  food_note text check (char_length(food_note) <= 120),
  likes text check (char_length(likes) <= 200),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- What only the person sees: phone, birthday, saved places and settings.
create table public.accounts (
  person_id uuid primary key references public.profiles (id) on delete cascade,
  settings jsonb not null default '{}' check (jsonb_typeof(settings) = 'object' and pg_column_size(settings) < 65536),
  updated_at timestamptz not null default now()
);

-- Prices and names that the server needs to know, so the app cannot choose its own price.
create table public.destinations (id text primary key, name text not null, ja text not null, photo text not null, price_each integer not null check (price_each >= 0));
create table public.ticket_prices (place_id text primary key, price integer not null check (price > 0), free_cancel_days integer not null default 3 check (free_cancel_days >= 0));

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  name text not null check (char_length(name) between 1 and 40),
  ja text not null default '' check (char_length(ja) <= 20),
  start_date date not null,
  end_date date not null,
  budget_each integer check (budget_each between 0 and 100000000),
  warn_at numeric check (warn_at > 0 and warn_at <= 1),
  status text not null default 'choosing' check (status in ('choosing', 'planned', 'done')),
  destination_id text references public.destinations (id),
  photo text not null default 'kanazawa',
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  check (end_date >= start_date and end_date - start_date < 60)
);

create table public.members (
  trip_id uuid not null references public.trips (id) on delete cascade,
  person_id uuid not null references public.profiles (id),
  role text not null check (role in ('organizer', 'traveler', 'guest')),
  joined_at timestamptz not null default now(),
  primary key (trip_id, person_id)
);
create index members_person on public.members (person_id);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  role text not null default 'traveler' check (role in ('traveler', 'guest')),
  status text not null default 'waiting' check (status in ('waiting', 'used', 'canceled')),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index invites_trip on public.invites (trip_id);

create table public.days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  number integer not null check (number between 1 and 60),
  date date not null,
  area text not null default '' check (char_length(area) <= 80),
  ja text not null default '' check (char_length(ja) <= 40),
  summary text not null default '' check (char_length(summary) <= 200)
);
create index days_trip on public.days (trip_id);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  kind text not null check (kind in ('destination', 'question')),
  question text not null check (char_length(question) between 1 and 160),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 1 and 12 and pg_column_size(options) < 8192),
  multiple boolean not null default false,
  changes_plan boolean not null default false,
  day_id uuid references public.days (id) on delete set null,
  closes_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'decided', 'tied')),
  winner_id text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);
create index votes_trip on public.votes (trip_id);
create index votes_day on public.votes (day_id);

create table public.ballots (
  vote_id uuid not null references public.votes (id) on delete cascade,
  person_id uuid not null references public.profiles (id),
  option_id text not null,
  primary key (vote_id, person_id, option_id)
);

create table public.stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_id uuid not null references public.days (id) on delete cascade,
  position integer not null check (position between 1 and 40),
  place_id text check (char_length(place_id) <= 60),
  title text not null check (char_length(title) between 1 and 80),
  starts_at text not null check (starts_at ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  minutes integer not null check (minutes between 0 and 1440),
  detail text not null default '' check (char_length(detail) <= 200),
  note jsonb check (pg_column_size(note) < 1024),
  booked boolean not null default false,
  leg jsonb check (pg_column_size(leg) < 512),
  at jsonb not null default '{"x":195,"y":240}' check (pg_column_size(at) < 256),
  visited_at timestamptz
);
create index stops_day on public.stops (day_id);
create index stops_trip on public.stops (trip_id);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  category text not null check (category in ('Stay', 'Trains', 'Food', 'Tickets', 'Other')),
  amount integer not null check (amount between 1 and 100000000),
  paid_by uuid not null references public.profiles (id),
  split text not null check (split in ('equal', 'amount')),
  at timestamptz not null default now(),
  note text check (char_length(note) <= 200),
  receipt text check (char_length(receipt) <= 300),
  updated_by uuid references public.profiles (id)
);
create index expenses_trip on public.expenses (trip_id);

create table public.expense_shares (
  expense_id uuid not null references public.expenses (id) on delete cascade,
  person_id uuid not null references public.profiles (id),
  amount integer not null check (amount >= 0),
  primary key (expense_id, person_id)
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  stop_id uuid not null references public.stops (id) on delete cascade,
  person_id uuid not null references public.profiles (id),
  price integer not null check (price > 0),
  paid_by uuid references public.profiles (id),
  status text not null default 'held' check (status in ('held', 'paid', 'refunded')),
  free_cancel_until date not null,
  code text not null,
  pay_key uuid,
  unique (stop_id, person_id),
  check ((status = 'paid') = (paid_by is not null))
);
create index tickets_trip on public.tickets (trip_id);
create index tickets_pay_key on public.tickets (pay_key);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  from_id uuid not null references public.profiles (id),
  to_id uuid not null references public.profiles (id),
  amount integer not null check (amount between 1 and 100000000),
  method text not null check (method in ('card', 'bank', 'cash')),
  status text not null check (status in ('sent', 'done')),
  created_by uuid not null default auth.uid() references public.profiles (id),
  at timestamptz not null default now(),
  check (from_id <> to_id)
);
create index payments_trip on public.payments (trip_id);

-- A trip chat has the same id as its trip. A chat between two people has both of them.
create table public.chats (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid unique references public.trips (id) on delete cascade,
  person_a uuid references public.profiles (id),
  person_b uuid references public.profiles (id),
  check ((trip_id is not null and trip_id = id and person_a is null and person_b is null) or (trip_id is null and person_a < person_b)),
  unique (person_a, person_b)
);
create index chats_b on public.chats (person_b);

create table public.chat_reads (
  chat_id uuid not null references public.chats (id) on delete cascade,
  person_id uuid not null references public.profiles (id),
  read_at timestamptz not null default now(),
  primary key (chat_id, person_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  from_id uuid not null default auth.uid() references public.profiles (id),
  text text check (char_length(text) between 1 and 2000),
  card jsonb check (jsonb_typeof(card) = 'object' and pg_column_size(card) < 2048),
  at timestamptz not null default clock_timestamp(),
  check (text is not null or card is not null)
);
create index messages_chat on public.messages (chat_id, at desc);

create table public.stamps (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null default auth.uid() references public.profiles (id),
  place text not null check (char_length(place) <= 40),
  kanji text not null check (char_length(kanji) <= 8),
  date text not null check (char_length(date) <= 10),
  ink text not null check (ink in ('shu', 'ai', 'matsuba')),
  trip_id uuid references public.trips (id) on delete set null,
  stop_id uuid references public.stops (id) on delete set null,
  collected_at timestamptz not null default now(),
  unique (person_id, stop_id)
);

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  detail text not null,
  icon text not null,
  href text not null,
  at timestamptz not null default now(),
  read boolean not null default false
);
create index notices_person on public.notices (person_id, at desc);

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null default auth.uid(),
  about text not null check (about in ('payment', 'ticket', 'trip', 'account')),
  text text not null check (char_length(text) between 1 and 2000),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (char_length(phone) <= 200),
  at timestamptz not null default now()
);

-- Switches for the owner of the service. Nobody can read or change them from the app.
create table private.settings (key text primary key, value jsonb not null);
insert into private.settings (key, value) values ('test_payments', 'true');

-- Wrong trip codes, so nobody can guess them.
create table private.wrong_codes (person_id uuid not null, at timestamptz not null default now());
create index wrong_codes_person on private.wrong_codes (person_id, at);

-- The same values as src/data/sample/destinations.ts and places.ts. A test compares them.
insert into public.destinations (id, name, ja, photo, price_each) values
  ('kanazawa', 'Kanazawa', '金沢', 'kanazawa', 72000),
  ('naoshima', 'Naoshima', '直島', 'naoshima', 88500),
  ('nikko', 'Nikko', '日光', 'nikko', 41000),
  ('kyoto', 'Kyoto', '京都', 'kyoto', 64000);
insert into public.ticket_prices (place_id, price) values ('museum', 1500), ('sagano', 880);
