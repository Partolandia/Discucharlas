-- Copia de referencia de la portada antes del primer cambio (imagen + encuadre).
alter table public.sessions
  add column if not exists image_path_baseline text,
  add column if not exists focus_x_baseline smallint
    check (focus_x_baseline is null or focus_x_baseline between 0 and 100),
  add column if not exists focus_y_baseline smallint
    check (focus_y_baseline is null or focus_y_baseline between 0 and 100);

-- Sesiones que ya tenían imagen: la versión actual pasa a ser el punto de partida.
update public.sessions
set
  image_path_baseline = image_path,
  focus_x_baseline = focus_x,
  focus_y_baseline = focus_y
where image_path is not null
  and image_path_baseline is null
  and focus_x_baseline is null;