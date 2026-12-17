-- ---------------------------------------------------------------------------
-- Calificación por rubros y fotos del encuentro.
--
-- La calificación dejó de ser un número suelto: se vota tema, contenido,
-- discusión y experiencia, y el promedio general es el promedio de los cuatro.
-- Las fotos del evento viven en el bucket público `imagenes`, como las
-- portadas; aquí solo se guarda su dirección y de quién es cada una.
-- ---------------------------------------------------------------------------

alter table public.session_ratings
  add column if not exists topic      smallint check (topic between 1 and 5),
  add column if not exists content    smallint check (content between 1 and 5),
  add column if not exists discussion smallint check (discussion between 1 and 5),
  add column if not exists experience smallint check (experience between 1 and 5);

-- La calificación general ya no se captura a mano.
alter table public.session_ratings alter column rating drop not null;

create table if not exists public.session_photos (
  id         uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  url        text not null,
  created_at timestamptz not null default now()
);
create index if not exists session_photos_session_idx
  on public.session_photos (session_id, created_at);

alter table public.session_photos enable row level security;

drop policy if exists photos_select on public.session_photos;
create policy photos_select on public.session_photos
  for select to authenticated using (public.is_active_member());

drop policy if exists photos_insert_own on public.session_photos;
create policy photos_insert_own on public.session_photos
  for insert to authenticated
  with check (user_id = auth.uid() and public.is_active_member());

-- Cada quien quita las suyas; administración puede quitar cualquiera.
drop policy if exists photos_delete_own_or_admin on public.session_photos;
create policy photos_delete_own_or_admin on public.session_photos
  for delete to authenticated
  using ((user_id = auth.uid() and public.is_active_member()) or public.is_admin());

grant select, insert, delete on public.session_photos to authenticated;

-- El promedio de cada rubro se publica aquí porque la calificación individual
-- solo la ve su autora: sin esta vista nadie podría ver el promedio. Se tira
-- primero porque las columnas nuevas van en medio y `create or replace` solo
-- deja agregarlas al final.
drop view if exists public.session_stats;

create view public.session_stats
with (security_invoker = false) as
  select
    s.id as session_id,
    (select round(avg(v)::numeric, 1)
       from public.session_ratings r
       cross join lateral (values (r.topic), (r.content), (r.discussion), (r.experience)) as t(v)
      where r.session_id = s.id and t.v is not null) as average_rating,
    (select count(*) from public.session_ratings r
      where r.session_id = s.id
        and coalesce(r.topic, r.content, r.discussion, r.experience) is not null) as rating_count,
    (select round(avg(r.topic)::numeric, 1) from public.session_ratings r where r.session_id = s.id) as topic_rating,
    (select round(avg(r.content)::numeric, 1) from public.session_ratings r where r.session_id = s.id) as content_rating,
    (select round(avg(r.discussion)::numeric, 1) from public.session_ratings r where r.session_id = s.id) as discussion_rating,
    (select round(avg(r.experience)::numeric, 1) from public.session_ratings r where r.session_id = s.id) as experience_rating,
    (select count(*) from public.session_comments c where c.session_id = s.id and c.deleted_at is null) as comment_count,
    (select count(*) from public.session_attendance a where a.session_id = s.id and a.present) as attendee_count,
    (select count(*) from public.session_rsvps v where v.session_id = s.id and v.response = 'yes') as rsvp_yes_count
  from public.sessions s
  where public.is_active_member();

grant select on public.session_stats to authenticated;
