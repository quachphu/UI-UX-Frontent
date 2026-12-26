-- Tomotabi: changes that touch more than one table, or that need a rule the app must not skip.
-- The work is done in the schema "private", which the API does not show. Each function first
-- checks who asks. The functions in "public" are only doors to them.

-- ------------------------------------------------------------------ Helpers

create function private.me() returns uuid language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign_in_first' using errcode = '42501'; end if;
  return auth.uid();
end $$;

create function private.need(trip uuid, roles text[]) returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.members where trip_id = trip and person_id = private.me() and role = any (roles)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
end $$;

-- 6 letters and numbers without the ones that look alike (0, O, 1, I, L).
create function private.new_code() returns text language sql volatile set search_path = '' as $$
  with b as (select uuid_send(gen_random_uuid()) as bytes)
  select string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', get_byte(b.bytes, i) % 31 + 1, 1), '') from b, generate_series(0, 5) as i;
$$;

create function private.yen(n integer) returns text language sql immutable set search_path = '' as $$ select '¥' || to_char(n, 'FM999,999,999'); $$;

create function private.name_of(person uuid) returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(name, ''), 'Someone') from public.profiles where id = person;
$$;

-- One line in the notices of everyone in the trip, but not of the person who did it.
create function private.tell(trip uuid, actor uuid, roles text[], title text, detail text, icon text, href text) returns void language sql volatile security definer set search_path = '' as $$
  insert into public.notices (person_id, title, detail, icon, href)
  select m.person_id, title, detail, icon, href from public.members m where m.trip_id = trip and m.person_id is distinct from actor and m.role = any (roles);
$$;

-- ------------------------------------------------------------------ Accounts

create function private.new_person() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, slot)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 40), get_byte(uuid_send(new.id), 0) % 6 + 1)
  on conflict (id) do nothing;
  insert into public.accounts (person_id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_new_person after insert on auth.users for each row execute function private.new_person();

create function private.delete_account() returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  who uuid := private.me();
  t record;
begin
  -- A trip needs an organizer, so the person who is in it longest takes over.
  for t in select m.trip_id from public.members m where m.person_id = who and m.role = 'organizer'
    and not exists (select 1 from public.members o where o.trip_id = m.trip_id and o.person_id <> who and o.role = 'organizer')
  loop
    update public.members set role = 'organizer' where trip_id = t.trip_id and person_id = (
      select person_id from public.members where trip_id = t.trip_id and person_id <> who order by (role = 'guest'), joined_at limit 1);
  end loop;
  delete from public.trips tr where exists (select 1 from public.members m where m.trip_id = tr.id and m.person_id = who)
    and not exists (select 1 from public.members m where m.trip_id = tr.id and m.person_id <> who);
  delete from public.tickets where person_id = who and status = 'held';
  delete from public.members where person_id = who;
  delete from public.ballots b using public.votes v where v.id = b.vote_id and v.status = 'open' and b.person_id = who;
  delete from public.stamps where person_id = who;
  delete from public.notices where person_id = who;
  delete from public.chat_reads where person_id = who;
  delete from public.accounts where person_id = who;
  update public.profiles set name = 'Former traveler', food_needs = '{}', food_note = null, likes = null, deleted_at = now() where id = who;
  delete from auth.users where id = who;
end $$;

-- ------------------------------------------------------------------ Trips

create function private.create_trip(trip jsonb, days jsonb, vote jsonb) returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  who uuid := private.me();
  tid uuid := (trip ->> 'id')::uuid;
  picked text := trip ->> 'destinationId';
  wanted text := trip ->> 'code';
begin
  if exists (select 1 from public.trips where id = tid) then
    perform private.need(tid, '{organizer}');
    return (select code from public.trips where id = tid);
  end if;
  if (select count(*) from public.trips where created_by = who and created_at > now() - interval '1 day') >= 20 then raise exception 'too_many_trips'; end if;
  if wanted is null or wanted !~ '^[A-Z0-9]{6}$' or exists (select 1 from public.trips where code = wanted) then wanted := private.new_code(); end if;
  insert into public.trips (id, code, name, ja, start_date, end_date, budget_each, warn_at, status, destination_id, photo, created_by)
  values (tid, wanted, trip ->> 'name', coalesce(trip ->> 'ja', ''), (trip ->> 'start')::date, (trip ->> 'end')::date, (trip ->> 'budgetEach')::integer, (trip ->> 'warnAt')::numeric,
    case when picked is null then 'choosing' else 'planned' end, picked, coalesce((select d.photo from public.destinations d where d.id = picked), 'kanazawa'), who);
  insert into public.members (trip_id, person_id, role) values (tid, who, 'organizer');
  insert into public.chats (id, trip_id) values (tid, tid);
  insert into public.days (id, trip_id, number, date, area, ja, summary)
  select (d ->> 'id')::uuid, tid, (d ->> 'number')::integer, (d ->> 'date')::date, coalesce(d ->> 'area', ''), coalesce(d ->> 'ja', ''), coalesce(d ->> 'summary', '') from jsonb_array_elements(days) d;
  if vote is not null and jsonb_typeof(vote) = 'object' then
    insert into public.votes (id, trip_id, kind, question, options, multiple, changes_plan, closes_at, created_by)
    values ((vote ->> 'id')::uuid, tid, 'destination', vote ->> 'question', vote -> 'options', false, true, (vote ->> 'closesAt')::timestamptz, who);
  end if;
  return wanted;
end $$;

create function private.set_dates(trip uuid, first date, last date, days jsonb) returns void language plpgsql volatile security definer set search_path = '' as $$
declare keep uuid[];
begin
  perform private.need(trip, '{organizer}');
  if exists (select 1 from public.stops where trip_id = trip and booked) then raise exception 'something_is_booked'; end if;
  select array_agg((d ->> 'id')::uuid) into keep from jsonb_array_elements(days) d;
  if jsonb_array_length(days) <> last - first + 1 then raise exception 'days_do_not_match'; end if;
  if exists (select 1 from public.stops s where s.trip_id = trip and not s.day_id = any (keep)) then raise exception 'day_has_stops'; end if;
  if exists (select 1 from public.days where id = any (keep) and trip_id <> trip) then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.days where trip_id = trip and not id = any (keep);
  insert into public.days (id, trip_id, number, date, area, ja, summary)
  select (d ->> 'id')::uuid, trip, (d ->> 'number')::integer, first + (d ->> 'number')::integer - 1, coalesce(d ->> 'area', ''), coalesce(d ->> 'ja', ''), coalesce(d ->> 'summary', '') from jsonb_array_elements(days) d
  on conflict (id) do update set number = excluded.number, date = excluded.date;
  update public.trips set start_date = first, end_date = last where id = trip;
  perform private.tell(trip, private.me(), '{organizer,traveler,guest}', private.name_of(private.me()) || ' changed the dates', 'Now ' || to_char(first, 'Mon FMDD') || ' to ' || to_char(last, 'Mon FMDD'), 'calendar-blank', '/trips/' || trip);
end $$;

-- What someone may see before they join: no plan, no costs, no chat. Wrong codes are counted.
create function private.preview_trip(wanted text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  who uuid := private.me();
  t public.trips;
begin
  if (select count(*) from private.wrong_codes where person_id = who and at > now() - interval '15 minutes') >= 10 then return jsonb_build_object('problem', 'slow_down'); end if;
  select * into t from public.trips where code = upper(wanted);
  if t.id is null then
    insert into private.wrong_codes (person_id) values (who);
    delete from private.wrong_codes where at < now() - interval '1 day';
    return jsonb_build_object('problem', 'unknown');
  end if;
  if t.status = 'done' or t.end_date < current_date then return jsonb_build_object('problem', 'ended'); end if;
  return jsonb_build_object('tripId', t.id, 'name', t.name, 'from', private.name_of(t.created_by), 'start', t.start_date, 'end', t.end_date, 'budgetEach', t.budget_each, 'photo', t.photo,
    'member', exists (select 1 from public.members where trip_id = t.id and person_id = who),
    'people', (select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'slot', p.slot, 'foodNeeds', '[]'::jsonb) order by m.joined_at) from public.members m join public.profiles p on p.id = m.person_id where m.trip_id = t.id));
end $$;

create function private.join_trip(wanted text) returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare
  who uuid := private.me();
  seen jsonb := private.preview_trip(wanted);
  tid uuid := (seen ->> 'tripId')::uuid;
  ask public.invites;
begin
  if tid is null then return null; end if;
  if (seen ->> 'member')::boolean then return tid; end if;
  if (select count(*) from public.members where trip_id = tid) >= 30 then raise exception 'trip_is_full'; end if;
  select * into ask from public.invites where trip_id = tid and status = 'waiting' and expires_at > now() and lower(name) = lower(private.name_of(who)) order by created_at desc limit 1;
  insert into public.members (trip_id, person_id, role) values (tid, who, coalesce(ask.role, 'traveler'));
  update public.invites set status = 'used' where id = ask.id;
  insert into public.tickets (trip_id, stop_id, person_id, price, free_cancel_until, code)
  select tid, s.id, who, p.price, d.date - p.free_cancel_days, 'TMT-' || private.new_code() from public.stops s join public.ticket_prices p on p.place_id = s.place_id join public.days d on d.id = s.day_id
  where s.trip_id = tid and coalesce(ask.role, 'traveler') <> 'guest';
  perform private.tell(tid, who, '{organizer,traveler,guest}', private.name_of(who) || ' joined', seen ->> 'name', 'user-plus', '/trips/' || tid || '/people');
  return tid;
end $$;

create function private.leave_trip(trip uuid, person uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if person <> private.me() then perform private.need(trip, '{organizer}'); end if;
  if not exists (select 1 from public.members where trip_id = trip and person_id = person) then return; end if;
  perform 1 from public.trips where id = trip for update;
  if (select count(*) from public.members where trip_id = trip) = 1 then
    delete from public.trips where id = trip;
    return;
  end if;
  if not exists (select 1 from public.members where trip_id = trip and person_id <> person and role = 'organizer') then raise exception 'last_organizer'; end if;
  delete from public.ballots b using public.votes v where v.id = b.vote_id and v.trip_id = trip and v.status = 'open' and b.person_id = person;
  delete from public.tickets where trip_id = trip and person_id = person and status = 'held';
  delete from public.members where trip_id = trip and person_id = person;
end $$;

create function private.set_role(trip uuid, person uuid, new_role text) returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  perform private.need(trip, '{organizer}');
  perform 1 from public.trips where id = trip for update;
  if new_role <> 'organizer' and not exists (select 1 from public.members where trip_id = trip and person_id <> person and role = 'organizer') then raise exception 'last_organizer'; end if;
  update public.members set role = new_role where trip_id = trip and person_id = person;
  insert into public.notices (person_id, title, detail, icon, href)
  select person, 'Your role changed', 'You are ' || case new_role when 'organizer' then 'an organizer' else 'a ' || new_role end || ' in ' || t.name || ' now', 'users', '/trips/' || trip || '/people' from public.trips t where t.id = trip and person <> private.me();
end $$;

-- ------------------------------------------------------------------ Votes

create function private.cast_ballot(vote uuid, option text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare v public.votes; who uuid := private.me();
begin
  select * into v from public.votes where id = vote for update;
  perform private.need(v.trip_id, '{organizer,traveler}');
  if v.status <> 'open' then raise exception 'vote_is_closed'; end if;
  if not v.options @> jsonb_build_array(jsonb_build_object('id', option)) then raise exception 'no_such_answer'; end if;
  if v.multiple then
    delete from public.ballots where vote_id = vote and person_id = who and option_id = option;
    if found then return; end if;
  else
    delete from public.ballots where vote_id = vote and person_id = who;
  end if;
  insert into public.ballots (vote_id, person_id, option_id) values (vote, who, option);
end $$;

-- Another place in the vote. The name comes from the list of the server.
create function private.add_answer(vote uuid, option text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare v public.votes;
begin
  select * into v from public.votes where id = vote for update;
  perform private.need(v.trip_id, '{organizer,traveler}');
  if v.status <> 'open' or v.kind <> 'destination' then raise exception 'vote_is_closed'; end if;
  if v.options @> jsonb_build_array(jsonb_build_object('id', option)) then return; end if;
  if not exists (select 1 from public.destinations where id = option) then raise exception 'no_such_answer'; end if;
  update public.votes set options = v.options || jsonb_build_object('id', option, 'label', option, 'destinationId', option) where id = vote;
end $$;

create function private.decide(v public.votes, winner text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare d public.destinations;
begin
  update public.votes set status = 'decided', winner_id = winner where id = v.id;
  if v.kind = 'destination' then
    select * into d from public.destinations where id = winner;
    if d.id is null then return; end if;
    update public.trips set status = 'planned', destination_id = d.id, photo = d.photo where id = v.trip_id;
    update public.days set area = d.name, ja = d.ja where trip_id = v.trip_id;
    perform private.tell(v.trip_id, null, '{organizer,traveler,guest}', 'You are going to ' || d.name, 'The group decided', 'users', '/trips/' || v.trip_id);
  end if;
end $$;

-- Ends a vote. Before the closing time only when everyone voted, or for an organizer or the person who asked.
create function private.close_vote(vote uuid) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v public.votes; who uuid := private.me(); best text[]; top integer; voters integer; people integer;
begin
  select * into v from public.votes where id = vote for update;
  perform private.need(v.trip_id, '{organizer,traveler}');
  if v.status <> 'open' then return v.status; end if;
  select count(distinct person_id) into voters from public.ballots where vote_id = vote;
  select count(*) into people from public.members where trip_id = v.trip_id and role <> 'guest';
  if v.closes_at > now() and voters < people and v.created_by <> who and not exists (select 1 from public.members where trip_id = v.trip_id and person_id = who and role = 'organizer') then raise exception 'not_yet'; end if;
  select max(n) into top from (select count(*) as n from public.ballots where vote_id = vote group by option_id) x;
  if top is null then
    if v.kind = 'question' then update public.votes set status = 'decided' where id = vote; return 'decided'; end if;
    return 'empty';
  end if;
  select array_agg(option_id) into best from (select option_id from public.ballots where vote_id = vote group by option_id having count(*) = top) x;
  if cardinality(best) > 1 then update public.votes set status = 'tied' where id = vote; return 'tied'; end if;
  perform private.decide(v, best[1]);
  return 'decided';
end $$;

create function private.break_tie(vote uuid, how text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare v public.votes; best text[]; top integer;
begin
  select * into v from public.votes where id = vote for update;
  perform private.need(v.trip_id, '{organizer,traveler}');
  if v.status <> 'tied' then return; end if;
  select max(n) into top from (select count(*) as n from public.ballots where vote_id = vote group by option_id) x;
  select array_agg(option_id) into best from (select option_id from public.ballots where vote_id = vote group by option_id having count(*) = top) x;
  if how = 'cheaper' and v.kind = 'destination' then
    perform private.decide(v, (select id from public.destinations where id = any (best) order by price_each, id limit 1));
    return;
  end if;
  update public.votes set status = 'open', closes_at = now() + interval '1 day',
    options = (select jsonb_agg(o order by n) from jsonb_array_elements(v.options) with ordinality as x (o, n) where o ->> 'id' = any (best)) where id = vote;
  delete from public.ballots where vote_id = vote;
end $$;

-- ------------------------------------------------------------------ Plan

-- Writes one whole day. A stop that comes from another day keeps its id and its tickets.
create function private.save_day(day uuid, stops jsonb) returns void language plpgsql volatile security definer set search_path = '' as $$
declare trip uuid; keep uuid[]; on_date date; who uuid := private.me();
begin
  select trip_id, date into trip, on_date from public.days where id = day for update;
  perform private.need(trip, '{organizer,traveler}');
  if jsonb_array_length(stops) > 40 then raise exception 'too_many_stops'; end if;
  select coalesce(array_agg((s ->> 'id')::uuid), '{}') into keep from jsonb_array_elements(stops) s;
  if exists (select 1 from public.stops where id = any (keep) and trip_id <> trip) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if exists (select 1 from public.tickets t join public.stops s on s.id = t.stop_id where s.day_id = day and not s.id = any (keep) and t.status = 'paid') then raise exception 'stop_has_paid_tickets'; end if;
  delete from public.stops where day_id = day and not id = any (keep);
  insert into public.stops (id, trip_id, day_id, position, place_id, title, starts_at, minutes, detail, note, booked, leg, at, visited_at)
  select (s ->> 'id')::uuid, trip, day, (s ->> 'position')::integer, s ->> 'placeId', s ->> 'title', s ->> 'startsAt', (s ->> 'minutes')::integer, coalesce(s ->> 'detail', ''), nullif(s -> 'note', 'null'),
    coalesce((s ->> 'booked')::boolean, false), nullif(s -> 'leg', 'null'), coalesce(s -> 'at', '{"x":195,"y":240}'), (s ->> 'visitedAt')::timestamptz
  from jsonb_array_elements(stops) s
  on conflict (id) do update set day_id = excluded.day_id, position = excluded.position, place_id = excluded.place_id, title = excluded.title, starts_at = excluded.starts_at, minutes = excluded.minutes,
    detail = excluded.detail, note = excluded.note, booked = excluded.booked, leg = excluded.leg, at = excluded.at, visited_at = coalesce(public.stops.visited_at, excluded.visited_at);
  insert into public.tickets (trip_id, stop_id, person_id, price, free_cancel_until, code)
  select trip, s.id, m.person_id, p.price, on_date - p.free_cancel_days, 'TMT-' || private.new_code()
  from public.stops s join public.ticket_prices p on p.place_id = s.place_id join public.members m on m.trip_id = trip and m.role <> 'guest'
  where s.day_id = day on conflict (stop_id, person_id) do nothing;
  if not exists (select 1 from public.notices where person_id <> who and href = '/trips/' || trip || '/day/' || (select number from public.days where id = day) and at > now() - interval '10 minutes') then
    perform private.tell(trip, who, '{organizer,traveler,guest}', private.name_of(who) || ' changed day ' || d.number, 'Take a look at the new plan', 'path', '/trips/' || trip || '/day/' || d.number) from public.days d where d.id = day;
  end if;
end $$;

create function private.stamp_visits() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.stops set visited_at = new.collected_at where id = new.stop_id and visited_at is null;
  return new;
end $$;
create trigger on_stamp after insert on public.stamps for each row execute function private.stamp_visits();

-- ------------------------------------------------------------------ Money

create function private.save_expense(expense jsonb) returns void language plpgsql volatile security definer set search_path = '' as $$
declare trip uuid := (expense ->> 'tripId')::uuid; eid uuid := (expense ->> 'id')::uuid; total integer := (expense ->> 'amount')::integer; who uuid := private.me(); old public.expenses; people uuid[];
begin
  perform private.need(trip, '{organizer,traveler}');
  select * into old from public.expenses where id = eid for update;
  if old.id is not null and old.trip_id <> trip then raise exception 'not_allowed' using errcode = '42501'; end if;
  if exists (select 1 from public.tickets where pay_key = eid) and total <> old.amount then raise exception 'paid_tickets_set_this_amount'; end if;
  if (select sum((s ->> 'amount')::integer) from jsonb_array_elements(expense -> 'shares') s) is distinct from total then raise exception 'shares_do_not_match'; end if;
  -- People who left stay possible in a cost that they were already in.
  select array_agg(person_id) into people from (select person_id from public.members where trip_id = trip union select person_id from public.expense_shares where expense_id = eid union select old.paid_by) x where person_id is not null;
  if ((expense ->> 'paidBy')::uuid = any (people)) is not true or exists (select 1 from jsonb_array_elements(expense -> 'shares') s where ((s ->> 'personId')::uuid = any (people)) is not true) then raise exception 'not_in_this_trip'; end if;
  insert into public.expenses (id, trip_id, title, category, amount, paid_by, split, at, note, receipt, updated_by)
  values (eid, trip, expense ->> 'title', expense ->> 'category', total, (expense ->> 'paidBy')::uuid, expense ->> 'split', coalesce((expense ->> 'at')::timestamptz, now()), expense ->> 'note', expense ->> 'receipt', who)
  on conflict (id) do update set title = excluded.title, category = excluded.category, amount = excluded.amount, paid_by = excluded.paid_by, split = excluded.split, note = excluded.note, receipt = excluded.receipt, updated_by = excluded.updated_by;
  delete from public.expense_shares where expense_id = eid;
  insert into public.expense_shares (expense_id, person_id, amount) select eid, (s ->> 'personId')::uuid, (s ->> 'amount')::integer from jsonb_array_elements(expense -> 'shares') s;
  if old.id is null then
    perform private.tell(trip, who, '{organizer,traveler}', private.name_of(who) || ' added an expense', (expense ->> 'title') || ', ' || private.yen(total) || ' split by ' || jsonb_array_length(expense -> 'shares'), 'receipt', '/expenses/' || eid);
  end if;
end $$;

-- The part that a payment service calls after the money really arrived. One key counts once.
create function private.tickets_paid(stop uuid, people uuid[], key uuid, payer uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare trip uuid; label text; total integer;
begin
  if exists (select 1 from public.tickets where pay_key = key) then return; end if;
  select s.trip_id, s.title into trip, label from public.stops s where s.id = stop for update;
  update public.tickets set status = 'paid', paid_by = payer, pay_key = key where stop_id = stop and person_id = any (people) and status = 'held';
  select sum(price) into total from public.tickets where pay_key = key;
  if total is null then raise exception 'nothing_to_pay'; end if;
  if exists (select 1 from public.tickets where pay_key = key and person_id <> payer) then
    insert into public.expenses (id, trip_id, title, category, amount, paid_by, split, updated_by) values (key, trip, regexp_replace(label, '^Kyoto Railway ', '') || ' tickets', 'Tickets', total, payer, 'equal', payer);
    insert into public.expense_shares (expense_id, person_id, amount) select key, person_id, price from public.tickets where pay_key = key;
  end if;
  perform private.tell(trip, payer, '{organizer,traveler}', private.name_of(payer) || ' paid tickets', label || ', ' || private.yen(total), 'ticket', '/stops/' || stop);
end $$;

-- Test payments: the app says it paid. This works only while the switch "test_payments" is on.
create function private.pay_tickets(stop uuid, people uuid[], key uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  perform private.need((select trip_id from public.stops where id = stop), '{organizer,traveler}');
  if (select value from private.settings where private.settings.key = 'test_payments') is distinct from 'true'::jsonb then raise exception 'payments_need_a_receipt'; end if;
  perform private.tickets_paid(stop, people, key, private.me());
end $$;

create function private.request_refund(ticket uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare t public.tickets; who uuid := private.me();
begin
  select * into t from public.tickets where id = ticket for update;
  if t.id is null or who not in (t.person_id, t.paid_by) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if t.status <> 'paid' then return; end if;
  if t.free_cancel_until < current_date then raise exception 'too_late_for_a_refund'; end if;
  if (select value from private.settings where key = 'test_payments') is distinct from 'true'::jsonb then raise exception 'payments_need_a_receipt'; end if;
  update public.tickets set status = 'held', paid_by = null, pay_key = null where id = ticket;
  delete from public.expense_shares where expense_id = t.pay_key and person_id = t.person_id;
  if exists (select 1 from public.expense_shares where expense_id = t.pay_key) then
    update public.expenses set amount = (select sum(amount) from public.expense_shares where expense_id = t.pay_key) where id = t.pay_key;
  else
    delete from public.expenses where id = t.pay_key;
  end if;
end $$;

-- ------------------------------------------------------------------ Chat

-- Only people who share a trip can start a private chat.
create function private.open_direct_chat(chat uuid, person uuid) returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare who uuid := private.me(); a uuid := least(who, person); b uuid := greatest(who, person); had uuid;
begin
  if who = person then raise exception 'not_allowed' using errcode = '42501'; end if;
  select id into had from public.chats where person_a = a and person_b = b;
  if had is not null then return had; end if;
  if not exists (select 1 from public.members m where m.person_id = person and m.trip_id in (select private.my_trips())) then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.chats (id, person_a, person_b) values (chat, a, b);
  return chat;
end $$;

create function private.mark_read(chat uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.chats c where c.id = chat and (c.trip_id in (select private.my_trips()) or private.me() in (c.person_a, c.person_b))) then return; end if;
  insert into public.chat_reads (chat_id, person_id, read_at) values (chat, private.me(), clock_timestamp()) on conflict (chat_id, person_id) do update set read_at = excluded.read_at;
end $$;

-- ------------------------------------------------------------------ Notices for simple changes

create function private.tell_about_vote() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.tell(new.trip_id, new.created_by, '{organizer,traveler}', private.name_of(new.created_by) || ' started a vote', new.question, 'users', case new.kind when 'destination' then '/trips/' || new.trip_id || '/vote' else '/chats/' || new.trip_id end);
  return new;
end $$;
create trigger on_vote after insert on public.votes for each row execute function private.tell_about_vote();

create function private.tell_about_payment() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notices (person_id, title, detail, icon, href)
  values (case when new.created_by = new.from_id then new.to_id else new.from_id end,
    case when new.created_by = new.from_id then private.name_of(new.from_id) || ' paid you back' else private.name_of(new.to_id) || ' got your cash' end, private.yen(new.amount), 'currency-jpy', '/trips/' || new.trip_id || '/budget');
  return new;
end $$;
create trigger on_payment after insert on public.payments for each row execute function private.tell_about_payment();

-- ------------------------------------------------------------------ Everything I can see, in one answer

-- The shape is the type "Data" in the app. It runs with the rights of the person, so the rules
-- of the tables decide what is in it.
create function public.my_data() returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'people', (select coalesce(jsonb_object_agg(id, jsonb_strip_nulls(jsonb_build_object('id', id, 'name', name, 'slot', slot, 'foodNeeds', food_needs, 'foodNote', food_note, 'likes', likes))), '{}') from public.profiles),
    'settings', (select settings from public.accounts),
    'trips', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'code', code, 'name', name, 'ja', ja, 'start', start_date, 'end', end_date, 'budgetEach', budget_each, 'warnAt', warn_at, 'status', status, 'destinationId', destination_id, 'photo', photo, 'createdBy', created_by) order by created_at), '[]') from public.trips),
    'members', (select coalesce(jsonb_agg(jsonb_build_object('tripId', trip_id, 'personId', person_id, 'role', role, 'joinedAt', joined_at) order by joined_at), '[]') from public.members),
    'invites', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tripId', trip_id, 'name', name, 'role', role, 'status', status, 'createdAt', created_at, 'expiresAt', expires_at) order by created_at), '[]') from public.invites),
    'votes', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', id, 'tripId', trip_id, 'kind', kind, 'question', question, 'options', options, 'multiple', multiple, 'changesPlan', changes_plan, 'dayId', day_id, 'closesAt', closes_at, 'status', status, 'winnerId', winner_id)) order by created_at), '[]') from public.votes),
    'ballots', (select coalesce(jsonb_agg(jsonb_build_object('voteId', vote_id, 'personId', person_id, 'optionId', option_id)), '[]') from public.ballots),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tripId', trip_id, 'number', number, 'date', date, 'area', area, 'ja', ja, 'summary', summary) order by number), '[]') from public.days),
    'stops', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', id, 'dayId', day_id, 'position', position, 'placeId', place_id, 'title', title, 'startsAt', starts_at, 'minutes', minutes, 'detail', detail, 'note', note, 'booked', booked, 'leg', leg, 'at', at, 'visitedAt', visited_at)) order by position), '[]') from public.stops),
    'tickets', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'stopId', stop_id, 'tripId', trip_id, 'personId', person_id, 'price', price, 'paidBy', paid_by, 'status', status, 'freeCancelUntil', free_cancel_until, 'code', code, 'payKey', pay_key)), '[]') from public.tickets),
    'expenses', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', e.id, 'tripId', e.trip_id, 'title', e.title, 'category', e.category, 'amount', e.amount, 'paidBy', e.paid_by, 'split', e.split, 'at', e.at, 'note', e.note, 'receipt', e.receipt, 'shares', s.shares)) order by e.at), '[]')
      from public.expenses e join (select expense_id, jsonb_agg(jsonb_build_object('personId', person_id, 'amount', amount)) as shares from public.expense_shares group by expense_id) s on s.expense_id = e.id),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tripId', trip_id, 'from', from_id, 'to', to_id, 'amount', amount, 'method', method, 'status', status, 'at', at) order by at), '[]') from public.payments),
    'chats', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', c.id, 'tripId', c.trip_id, 'personId', case when c.trip_id is null then case when c.person_a = (select auth.uid()) then c.person_b else c.person_a end end, 'readAt', r.read_at))), '[]') from public.chats c left join public.chat_reads r on r.chat_id = c.id),
    'messages', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', id, 'chatId', chat_id, 'from', from_id, 'text', text, 'card', card, 'at', at, 'state', 'sent')) order by at), '[]') from (select m.*, row_number() over (partition by m.chat_id order by m.at desc) as n from public.messages m) x where n <= 200),
    'stamps', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', id, 'personId', person_id, 'place', place, 'kanji', kanji, 'date', date, 'ink', ink, 'tripId', trip_id, 'stopId', stop_id, 'collectedAt', collected_at)) order by collected_at desc), '[]') from public.stamps),
    'notices', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'detail', detail, 'icon', icon, 'href', href, 'at', at, 'read', read) order by at desc), '[]') from (select * from public.notices order by at desc limit 50) n)
  );
$$;

-- ------------------------------------------------------------------ Doors

create function public.create_trip(trip jsonb, days jsonb, vote jsonb default null) returns text language sql set search_path = '' as $$ select private.create_trip(trip, days, vote); $$;
create function public.set_dates(trip_id uuid, start_date date, end_date date, days jsonb) returns void language sql set search_path = '' as $$ select private.set_dates(trip_id, start_date, end_date, days); $$;
create function public.preview_trip(trip_code text) returns jsonb language sql set search_path = '' as $$ select private.preview_trip(trip_code); $$;
create function public.join_trip(trip_code text) returns uuid language sql set search_path = '' as $$ select private.join_trip(trip_code); $$;
create function public.leave_trip(trip_id uuid, person_id uuid) returns void language sql set search_path = '' as $$ select private.leave_trip(trip_id, person_id); $$;
create function public.set_role(trip_id uuid, person_id uuid, new_role text) returns void language sql set search_path = '' as $$ select private.set_role(trip_id, person_id, new_role); $$;
create function public.cast_ballot(vote_id uuid, option_id text) returns void language sql set search_path = '' as $$ select private.cast_ballot(vote_id, option_id); $$;
create function public.add_answer(vote_id uuid, option_id text) returns void language sql set search_path = '' as $$ select private.add_answer(vote_id, option_id); $$;
create function public.close_vote(vote_id uuid) returns text language sql set search_path = '' as $$ select private.close_vote(vote_id); $$;
create function public.break_tie(vote_id uuid, how text) returns void language sql set search_path = '' as $$ select private.break_tie(vote_id, how); $$;
create function public.save_day(day_id uuid, stops jsonb) returns void language sql set search_path = '' as $$ select private.save_day(day_id, stops); $$;
create function public.save_expense(expense jsonb) returns void language sql set search_path = '' as $$ select private.save_expense(expense); $$;
create function public.pay_tickets(stop_id uuid, for_ids uuid[], key uuid) returns void language sql set search_path = '' as $$ select private.pay_tickets(stop_id, for_ids, key); $$;
create function public.request_refund(ticket_id uuid) returns void language sql set search_path = '' as $$ select private.request_refund(ticket_id); $$;
create function public.open_direct_chat(chat_id uuid, person_id uuid) returns uuid language sql set search_path = '' as $$ select private.open_direct_chat(chat_id, person_id); $$;
create function public.mark_read(chat_id uuid) returns void language sql set search_path = '' as $$ select private.mark_read(chat_id); $$;
create function public.delete_account() returns void language sql set search_path = '' as $$ select private.delete_account(); $$;

revoke all on all functions in schema public from public, anon;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema public to authenticated;
-- The doors run as the person, so the person needs these. The helpers that check nothing stay closed.
grant execute on function private.create_trip(jsonb, jsonb, jsonb), private.set_dates(uuid, date, date, jsonb), private.preview_trip(text), private.join_trip(text), private.leave_trip(uuid, uuid), private.set_role(uuid, uuid, text),
  private.cast_ballot(uuid, text), private.add_answer(uuid, text), private.close_vote(uuid), private.break_tie(uuid, text), private.save_day(uuid, jsonb), private.save_expense(jsonb), private.pay_tickets(uuid, uuid[], uuid), private.request_refund(uuid),
  private.open_direct_chat(uuid, uuid), private.mark_read(uuid), private.delete_account() to authenticated;
