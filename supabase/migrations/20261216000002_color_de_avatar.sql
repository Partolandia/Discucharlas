-- Color del avatar: cada integrante elige el suyo de la paleta del club.
-- Hasta ahora se derivaba del id, así que dos personas podían coincidir y
-- nadie podía cambiarlo.
alter table public.profiles
  add column if not exists avatar_color text
    check (avatar_color is null or avatar_color ~ '^#[0-9a-fA-F]{6}$');

-- La vista enumera sus columnas, así que hay que volver a crearla para que el
-- club y Comunidad puedan pintar el color de cada quien. Se tira primero:
-- `create or replace` no deja meter una columna en medio de la lista.
drop view if exists public.member_directory;

create view public.member_directory
with (security_invoker = false) as
  select
    p.id,
    p.first_name,
    p.last_name,
    p.bio,
    p.interests,
    p.avatar_path,
    p.avatar_color,
    p.role,
    p.status,
    p.birthday_day,
    p.birthday_month,
    p.created_at
  from public.profiles p
  where p.status = 'active'
    and public.is_active_member();

grant select on public.member_directory to authenticated;
