-- Tomotabi: who may see and change what. Guests see the plan and the chat, not the money.

-- The trips of the signed in person. These two run with more rights, because the table with
-- the members cannot ask itself. They only ever answer about auth.uid().
create function private.my_trips() returns setof uuid language sql stable security definer set search_path = '' as $$
  select trip_id from public.members where person_id = (select auth.uid());
$$;
create function private.my_trips_as(roles text[]) returns setof uuid language sql stable security definer set search_path = '' as $$
  select trip_id from public.members where person_id = (select auth.uid()) and role = any (roles);
$$;

-- Everyone this person may know by name: people in the same trips, people who left but still
-- stand in a shared cost or message, and people in private chats.
create function private.my_people() returns setof uuid language sql stable security definer set search_path = '' as $$
  select (select auth.uid())
  union select m.person_id from public.members m where m.trip_id in (select private.my_trips())
  union select x.from_id from public.messages x where x.chat_id in (select private.my_trips())
  union select e.paid_by from public.expenses e where e.trip_id in (select private.my_trips())
  union select s.person_id from public.expense_shares s join public.expenses e on e.id = s.expense_id where e.trip_id in (select private.my_trips())
  union select case when c.person_a = (select auth.uid()) then c.person_b else c.person_a end from public.chats c where (select auth.uid()) in (c.person_a, c.person_b);
$$;

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.destinations enable row level security;
alter table public.ticket_prices enable row level security;
alter table public.trips enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;
alter table public.days enable row level security;
alter table public.votes enable row level security;
alter table public.ballots enable row level security;
alter table public.stops enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_shares enable row level security;
alter table public.tickets enable row level security;
alter table public.payments enable row level security;
alter table public.chats enable row level security;
alter table public.chat_reads enable row level security;
alter table public.messages enable row level security;
alter table public.stamps enable row level security;
alter table public.notices enable row level security;
alter table public.support_messages enable row level security;
alter table private.settings enable row level security;
alter table private.wrong_codes enable row level security;

-- Older projects open new tables by themselves, so close everything first.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.my_trips(), private.my_trips_as(text[]), private.my_people() to authenticated;

-- Reading
create policy "read: people I know" on public.profiles for select to authenticated using (id in (select private.my_people()));
create policy "read: my account" on public.accounts for select to authenticated using (person_id = (select auth.uid()));
create policy "read: everyone signed in" on public.destinations for select to authenticated using (true);
create policy "read: everyone signed in" on public.ticket_prices for select to authenticated using (true);
create policy "read: my trips" on public.trips for select to authenticated using (id in (select private.my_trips()));
create policy "read: my trips" on public.members for select to authenticated using (trip_id in (select private.my_trips()));
create policy "read: my trips" on public.invites for select to authenticated using (trip_id in (select private.my_trips_as('{organizer,traveler}')));
create policy "read: my trips" on public.days for select to authenticated using (trip_id in (select private.my_trips()));
create policy "read: my trips" on public.votes for select to authenticated using (trip_id in (select private.my_trips()));
create policy "read: votes I see" on public.ballots for select to authenticated using (vote_id in (select id from public.votes));
create policy "read: my trips" on public.stops for select to authenticated using (trip_id in (select private.my_trips()));
create policy "read: not for guests" on public.expenses for select to authenticated using (trip_id in (select private.my_trips_as('{organizer,traveler}')));
create policy "read: expenses I see" on public.expense_shares for select to authenticated using (expense_id in (select id from public.expenses));
create policy "read: not for guests" on public.tickets for select to authenticated using (trip_id in (select private.my_trips_as('{organizer,traveler}')));
create policy "read: not for guests" on public.payments for select to authenticated using (trip_id in (select private.my_trips_as('{organizer,traveler}')));
create policy "read: my chats" on public.chats for select to authenticated using (trip_id in (select private.my_trips()) or person_a = (select auth.uid()) or person_b = (select auth.uid()));
create policy "read: my own" on public.chat_reads for select to authenticated using (person_id = (select auth.uid()));
create policy "read: my chats" on public.messages for select to authenticated using (chat_id in (select id from public.chats));
create policy "read: my own" on public.stamps for select to authenticated using (person_id = (select auth.uid()));
create policy "read: my own" on public.notices for select to authenticated using (person_id = (select auth.uid()));
grant select on public.profiles, public.accounts, public.destinations, public.ticket_prices, public.trips, public.members, public.invites, public.days, public.votes, public.ballots, public.stops, public.expenses, public.expense_shares, public.tickets, public.payments, public.chats, public.chat_reads, public.messages, public.stamps, public.notices to authenticated;

-- Simple changes go straight to a table. Only the named columns can be written.
create policy "change: my own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant update (name, food_needs, food_note, likes) on public.profiles to authenticated;

create policy "change: my account" on public.accounts for update to authenticated using (person_id = (select auth.uid())) with check (person_id = (select auth.uid()));
grant update (settings) on public.accounts to authenticated;

create policy "change: organizers" on public.trips for update to authenticated using (id in (select private.my_trips_as('{organizer}'))) with check (id in (select private.my_trips_as('{organizer}')));
grant update (name, budget_each, warn_at, status) on public.trips to authenticated;

create policy "add: not for guests" on public.invites for insert to authenticated with check (created_by = (select auth.uid()) and status = 'waiting' and expires_at < now() + interval '31 days' and trip_id in (select private.my_trips_as('{organizer,traveler}')));
create policy "change: organizers" on public.invites for update to authenticated using (trip_id in (select private.my_trips_as('{organizer}'))) with check (trip_id in (select private.my_trips_as('{organizer}')));
grant insert (id, trip_id, name, role, status, expires_at) on public.invites to authenticated;
grant update (status) on public.invites to authenticated;

create policy "add: not for guests" on public.votes for insert to authenticated with check (created_by = (select auth.uid()) and kind = 'question' and status = 'open' and winner_id is null and trip_id in (select private.my_trips_as('{organizer,traveler}')) and (day_id is null or day_id in (select d.id from public.days d where d.trip_id = votes.trip_id)));
grant insert (id, trip_id, kind, question, options, multiple, changes_plan, day_id, closes_at, status) on public.votes to authenticated;

create policy "remove: my own, while open" on public.ballots for delete to authenticated using (person_id = (select auth.uid()) and vote_id in (select id from public.votes where status = 'open'));
grant delete on public.ballots to authenticated;

create policy "remove: not for guests" on public.expenses for delete to authenticated using (trip_id in (select private.my_trips_as('{organizer,traveler}')) and not exists (select 1 from public.tickets t where t.pay_key = expenses.id));
grant delete on public.expenses to authenticated;

-- Both people have to be in the trip. I write down what I paid, or cash that I got.
create policy "add: between two members" on public.payments for insert to authenticated with check (
  created_by = (select auth.uid())
  and (from_id = (select auth.uid()) or (to_id = (select auth.uid()) and method = 'cash'))
  and trip_id in (select private.my_trips_as('{organizer,traveler}'))
  and exists (select 1 from public.members m where m.trip_id = payments.trip_id and m.person_id = payments.from_id)
  and exists (select 1 from public.members m where m.trip_id = payments.trip_id and m.person_id = payments.to_id));
grant insert (id, trip_id, from_id, to_id, amount, method, status) on public.payments to authenticated;

create policy "add: my chats" on public.messages for insert to authenticated with check (
  from_id = (select auth.uid())
  and chat_id in (select c.id from public.chats c where c.trip_id is null or c.trip_id in (select private.my_trips_as('{organizer,traveler}'))));
grant insert (id, chat_id, text, card) on public.messages to authenticated;

create policy "add: my own" on public.stamps for insert to authenticated with check (person_id = (select auth.uid()) and (trip_id is null or trip_id in (select private.my_trips())) and (stop_id is null or stop_id in (select s.id from public.stops s where s.trip_id = stamps.trip_id)));
grant insert (id, place, kanji, date, ink, trip_id, stop_id, collected_at) on public.stamps to authenticated;

create policy "change: my own" on public.notices for update to authenticated using (person_id = (select auth.uid())) with check (person_id = (select auth.uid()));
grant update (read) on public.notices to authenticated;

create policy "add: my own" on public.support_messages for insert to authenticated with check (person_id = (select auth.uid()));
grant insert (id, about, text, email, phone) on public.support_messages to authenticated;

-- The server side of the service, for example a payment webhook.
grant select, insert, update, delete on all tables in schema public to service_role;
