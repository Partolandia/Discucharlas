/** Campos de `sessions` usados para restablecer portada e encuadre. */
export type PortadaConBaseline = {
  image_path: string | null;
  focus_x: number;
  focus_y: number;
  image_path_baseline: string | null;
  focus_x_baseline: number | null;
  focus_y_baseline: number | null;
};

/** Hay una copia guardada antes del primer cambio de imagen o encuadre. */
export function tieneBaselinePortada(sesion: PortadaConBaseline): boolean {
  return sesion.focus_x_baseline !== null;
}

export function portadaDifiereDeBaseline(sesion: PortadaConBaseline): boolean {
  if (!tieneBaselinePortada(sesion)) return false;
  const fx = sesion.focus_x_baseline ?? 50;
  const fy = sesion.focus_y_baseline ?? 50;
  return (
    sesion.image_path !== sesion.image_path_baseline ||
    sesion.focus_x !== fx ||
    sesion.focus_y !== fy
  );
}