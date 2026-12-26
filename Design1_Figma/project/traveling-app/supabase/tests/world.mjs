import { PGlite } from '@electric-sql/pglite';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const folder = new URL('../migrations/', import.meta.url);

/** The parts of a Supabase project that the migrations expect. */
const supabase = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; grant usage on schema auth to authenticated, anon;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid $$;
  grant execute on function auth.uid() to anon, authenticated;
  create schema realtime; grant usage on schema realtime to authenticated;
  create table realtime.messages (id bigint generated always as identity, topic text, event text, payload jsonb, private boolean);
  alter table realtime.messages enable row level security; grant select on realtime.messages to authenticated;
  create function realtime.topic() returns text language sql stable as $$ select current_setting('realtime.topic', true) $$;
  create function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql as $$ insert into realtime.messages (topic, event, payload, private) values (topic, event, payload, private) $$;
  create schema storage; grant usage on schema storage to authenticated;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security; grant select, insert on storage.objects to authenticated;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema public to anon, authenticated, service_role;
  -- What an older project does by itself. The migrations have to close it again.
  alter default privileges in schema public grant all on tables to anon, authenticated;
`;

export async function newWorld() {
  const db = new PGlite();
  await db.exec(supabase);
  for (const f of readdirSync(folder).sort()) await db.exec(readFileSync(new URL(f, folder), 'utf8'));

  /** Runs as a signed in person, as the app does. One call is one transaction. */
  const as = (who) => async (sql, params = []) =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [who ? JSON.stringify({ sub: who, role: 'authenticated' }) : '{}']);
      await tx.exec(`set local role ${who ? 'authenticated' : 'anon'}`);
      return (await tx.query(sql, params)).rows;
    });

  const person = async (name) => {
    const id = randomUUID();
    await db.query('insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)', [id, `${name.toLowerCase()}@example.com`, JSON.stringify({ full_name: name })]);
    const run = as(id);
    return { id, name, run, data: async () => (await run('select public.my_data() as d'))[0].d, topic: async (t) => db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true), set_config('realtime.topic', $2, true)", [JSON.stringify({ sub: id }), t]);
      await tx.exec('set local role authenticated');
      return (await tx.query('select 1 from realtime.messages limit 1')).rows.length > 0;
    }) };
  };

  /** A trip with 3 days and an open vote. */
  const trip = async (owner, { choosing = false, start = '2027-04-03', today = false } = {}) => {
    const id = randomUUID();
    const date = (n) => new Date(Date.parse(`${start}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    const days = [0, 1, 2].map((n) => ({ id: randomUUID(), number: n + 1, date: date(n), area: '', ja: '', summary: '' }));
    const vote = choosing ? { id: randomUUID(), question: 'Where should we go?', closesAt: '2099-01-01T00:00:00Z', options: ['kanazawa', 'naoshima', 'nikko'].map((x) => ({ id: x, label: x, destinationId: x })) } : null;
    const [{ code }] = await owner.run('select public.create_trip($1, $2, $3) as code', [{ id, code: null, name: 'Spring', ja: '春', start: days[0].date, end: days[2].date, budgetEach: 80000, warnAt: 0.8, destinationId: choosing ? null : 'kyoto' }, JSON.stringify(days), vote]);
    // The limit of trips for each day has its own test.
    if (!today) await db.query("update public.trips set created_at = now() - interval '2 days' where id = $1", [id]);
    return { id, code, days, vote };
  };
  const join = (p, t) => p.run('select public.join_trip($1) as id', [t.code]).then((r) => r[0].id);
  const stop = (over = {}) => ({ id: randomUUID(), position: 1, title: 'Tea house', startsAt: '10:00', minutes: 60, detail: '', booked: false, at: { x: 1, y: 2 }, ...over });
  const saveDay = (p, dayId, stops) => p.run('select public.save_day($1, $2)', [dayId, JSON.stringify(stops)]);
  return { db, as, person, trip, join, stop, saveDay, anon: as(null) };
}
export { randomUUID };
