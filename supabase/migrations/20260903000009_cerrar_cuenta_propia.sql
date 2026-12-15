-- Ajustes > Cerrar mi cuenta.
--
-- Una integrante puede pedir que se suspenda su propia cuenta para que
-- administración pueda reactivarla después. El cambio de estado pasa por esta
-- función, no por una actualización libre del perfil: conserva la garantía de
-- que siempre exista al menos una administradora activa.
create or replace function public.suspend_own_account()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  me public.profiles%rowtype;
  active_admins integer;
begin
  select * into me
  from public.profiles
  where id = auth.uid()
  for update;

  if me.id is null or me.status <> 'active' then
    raise exception 'Tu cuenta ya no está activa.' using errcode = 'P0001';
  end if;

  if me.role = 'admin' then
    select count(*) into active_admins
    from public.profiles
    where role = 'admin' and status = 'active';

    if active_admins <= 1 then
      raise exception 'No puedes cerrar la última cuenta administradora activa del club.'
        using errcode = 'P0001';
    end if;
  end if;

  perform set_config('discucharlas.privilege_change', 'on', true);
  update public.profiles set status = 'suspended' where id = me.id;

  insert into public.admin_audit_log (actor_id, action, entity_type, entity_id)
  values (me.id, 'suspend_own_account', 'profile', me.id);
end;
$$;

grant execute on function public.suspend_own_account() to authenticated;
