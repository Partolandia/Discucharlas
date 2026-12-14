"use client";

import { useActionState, useState } from "react";
import { guardarEncuadre, type Resultado } from "@/app/(admin)/admin/acciones";

/**
 * `#homeCoverTools` del prototipo: la portada es cuadrada y el hero una
 * franja, así que administración elige qué parte se ve.
 *
 * El panel se enseña siempre que haya una próxima Discucharla, aunque todavía
 * no tenga portada: así queda claro desde Inicio que esa imagen se puede
 * cambiar y dónde se cambia.
 */
export function EncuadreDePortada({
  hayPortada,
  sesion,
  x,
  y,
}: {
  hayPortada: boolean;
  sesion: string;
  x: number;
  y: number;
}) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarEncuadre, {});
  const [abierto, setAbierto] = useState(false);

  if (!hayPortada) {
    return (
      <div data-admin-only="panel" id="homeCoverTools">
        <h3>Portada de la próxima Discucharla</h3>
        <p className="club-muted">
          Esta Discucharla todavía no tiene portada propia, así que arriba se ve la imagen de la
          app. Cuando subas una desde Crear Discucharla, aquí podrás encuadrarla.
        </p>
      </div>
    );
  }

  return (
    <div data-admin-only="panel" id="homeCoverTools">
      <button
        className="club-back"
        data-admin-only="control"
        id="homeFocusOpen"
        type="button"
        onClick={() => setAbierto(!abierto)}
      >
        Ajustar encuadre de la portada
      </button>

      <form action={accion} className="club-panel" hidden={!abierto} id="homeFocusEditor">
          <input type="hidden" name="sesion" value={sesion} />
          <h3>Encuadre de la portada</h3>
          <p className="club-muted">
            Mueve la imagen dentro del panel lateral. La foto conserva sus proporciones; los bordes
            que no quepan se recortan.
          </p>

          <label className="club-label" htmlFor="homeFocusX">
            IZQUIERDA ↔ DERECHA
          </label>
          <input defaultValue={x} id="homeFocusX" max={100} min={0} name="x" type="range" />

          <label className="club-label" htmlFor="homeFocusY">
            ARRIBA ↔ ABAJO
          </label>
          <input defaultValue={y} id="homeFocusY" max={100} min={0} name="y" type="range" />

          <div className="club-actions">
            <button
              className="club-button"
              data-admin-only="control"
              disabled={pendiente}
              id="homeFocusSave"
              type="submit"
            >
              Guardar encuadre
            </button>
            <button
              className="club-back"
              data-admin-only="control"
              id="homeFocusCancel"
              type="button"
              onClick={() => setAbierto(false)}
            >
              Cancelar
            </button>
          </div>

          <p id="homeFocusMessage" role="status">
            {estado.error ?? estado.exito}
          </p>
      </form>
    </div>
  );
}
