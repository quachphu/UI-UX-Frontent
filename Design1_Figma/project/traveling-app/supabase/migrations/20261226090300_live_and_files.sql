-- Tomotabi: live updates and files.

-- "Something changed" goes to a private channel for each trip and each person. It carries no data:
-- the app then asks for my_data(), so the access rules are checked in one place only.
create function private.ping(topic text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare said text := coalesce(current_setting('tomotabi.said', true), '');
begin
  -- One change can touch many rows. One message for each channel is enough.
  if position(topic in said) > 0 then return; end if;
  perform set_config('tomotabi.said', said || ' ' || topic, true);
  perform realtime.send('{}'::jsonb, 'changed', topic, true);
end $$;

create function private.changed() returns trigger language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end); trip text; person text;
begin
  trip := case tg_table_name
    when 'trips' then r ->> 'id'
    when 'ballots' then (select v.trip_id::text from public.votes v where v.id = (r ->> 'vote_id')::uuid)
    when 'messages' then (select c.trip_id::text from public.chats c where c.id = (r ->> 'chat_id')::uuid)
    else r ->> 'trip_id' end;
  if trip is not null then perform private.ping('trip:' || trip); end if;
  if tg_table_name in ('members', 'notices', 'accounts') then perform private.ping('person:' || (r ->> 'person_id')); end if;
  if tg_table_name = 'messages' and trip is null then
    for person in select unnest(array[c.person_a, c.person_b])::text from public.chats c where c.id = (r ->> 'chat_id')::uuid loop perform private.ping('person:' || person); end loop;
  end if;
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['trips', 'members', 'invites', 'days', 'votes', 'ballots', 'stops', 'expenses', 'tickets', 'payments', 'messages', 'notices', 'accounts'] loop
    execute format('create trigger live after insert or update or delete on public.%I for each row execute function private.changed()', t);
  end loop;
end $$;

create policy "my channels" on realtime.messages for select to authenticated using (
  (select realtime.topic()) = 'person:' || (select auth.uid())::text
  or (select realtime.topic()) in (select 'trip:' || t::text from private.my_trips() t));

-- Photos in a chat and receipts. The first folder is the id of the chat, so the chat decides who sees them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-files', 'trip-files', false, 10485760, '{image/jpeg,image/png,image/webp,image/heic,application/pdf}') on conflict (id) do nothing;

create policy "files of my chats" on storage.objects for select to authenticated using (bucket_id = 'trip-files' and (storage.foldername(name))[1] in (select id::text from public.chats));
create policy "add to my chats" on storage.objects for insert to authenticated with check (bucket_id = 'trip-files' and (storage.foldername(name))[1] in (select id::text from public.chats));

revoke all on function private.ping(text), private.changed() from public, anon, authenticated;
