-- ---------------------------------------------------------------------------
-- Carga del historial desde el Excel del club.
--
-- Las Discucharlas de antes de la app viven en una hoja de cálculo. Se suben
-- con el mismo formato que se descarga, así que hacen falta tres cosas: saber
-- de dónde salió cada ficha, evitar que una subida repetida duplique el
-- historial, y poder adelantar el folio DC-#### cuando el archivo trae los
-- suyos.
-- ---------------------------------------------------------------------------

alter table public.sessions
  add column if not exists source text not null default 'app'
    check (source in ('app', 'excel'));

comment on column public.sessions.source is
  'app = creada en la aplicación; excel = subida desde el registro del club.';

-- El distinto: una Discucharla es la misma si repite episodio y fecha. Se
-- compara sin mayúsculas ni espacios de sobra porque el Excel se llena a mano.
-- Las fichas sin fecha quedan fuera: un borrador todavía no es nada.
create unique index if not exists sessions_episodio_fecha_unico
  on public.sessions (lower(btrim(episode_title)), date)
  where date is not null;

-- El folio lo da una secuencia. Si el archivo trae DC-0037, la siguiente ficha
-- creada en la app tiene que salir con DC-0038 y no chocar.
create or replace function public.sincronizar_folio_sesiones()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  maximo bigint;
begin
  if not public.is_admin() then
    raise exception 'solo administración puede sincronizar el folio';
  end if;

  select coalesce(max(nullif(regexp_replace(human_id, '\D', '', 'g'), '')::bigint), 0)
    into maximo
    from public.sessions;

  return setval('public.session_human_id_seq', greatest(maximo, 1));
end;
$$;

grant execute on function public.sincronizar_folio_sesiones() to authenticated;
