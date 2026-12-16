"use client";

import { useActionState, useRef, useState } from "react";
import {
  actualizarFichaDiscucharla,
  restaurarPortadaDiscucharla,
  type Resultado,
} from "@/app/(admin)/admin/acciones";

type Datos = {
  id: string;
  titulo: string;
  podcast: string | null;
  url: string | null;
  fecha: string | null;
  inicio: string | null;
  fin: string | null;
  lugar: string | null;
  estado: "draft" | "upcoming" | "past" | "cancelled";
  puedeRestaurarPortada: boolean;
};

const ETIQUETA_ESTADO: Record<Datos["estado"], string> = {
  draft: "Borrador",
  upcoming: "Próxima",
  past: "Realizada",
  cancelled: "Cancelada",
};

/**
 * Controles que el prototipo muestra dentro de la ficha. Solo llegan a esta
 * rama del árbol si la página ya verificó que la cuenta es administradora; las
 * acciones del servidor vuelven a comprobarlo antes de escribir.
 */
export function ControlesSesionAdmin({ sesion }: { sesion: Datos }) {
  const formaEstado = useRef<HTMLFormElement>(null);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [resultadoRestaurar, restaurarPortada, restaurando] = useActionState<Resultado, FormData>(
    restaurarPortadaDiscucharla,
    {},
  );
  const [resultadoEstado, guardarEstado, cambiandoEstado] = useActionState<Resultado, FormData>(
    actualizarFichaDiscucharla,
    {},
  );
  const [resultadoDatos, guardarDatos, guardandoDatos] = useActionState<Resultado, FormData>(
    actualizarFichaDiscucharla,
    {},
  );

  const ocultos = (estado: Datos["estado"]) => (
    <>
      <input name="sesion" type="hidden" value={sesion.id} />
      <input name="episodio" type="hidden" value={sesion.titulo} />
      <input name="podcast" type="hidden" value={sesion.podcast ?? ""} />
      <input name="url" type="hidden" value={sesion.url ?? ""} />
      <input name="fecha" type="hidden" value={sesion.fecha ?? ""} />
      <input name="inicio" type="hidden" value={sesion.inicio ?? ""} />
      <input name="fin" type="hidden" value={sesion.fin ?? ""} />
      <input name="lugar" type="hidden" value={sesion.lugar ?? ""} />
      <input name="estado" type="hidden" value={estado} />
    </>
  );

  return (
    <>
      {sesion.puedeRestaurarPortada && (
        <section className="session-restore-admin" data-admin-only="panel" id="sessionRestoreAdmin">
          <form action={restaurarPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <button className="session-admin-button" disabled={restaurando} type="submit">
              {restaurando ? "Restableciendo…" : "Restablecer imagen original"}
            </button>
          </form>
          <p className="session-admin-message" role="status">
            {resultadoRestaurar.error ?? resultadoRestaurar.exito}
          </p>
        </section>
      )}

      <form action={guardarEstado} className="state-control session-state" data-admin-only="panel" ref={formaEstado}>
        {ocultos(sesion.estado)}
        <b>Estado: {ETIQUETA_ESTADO[sesion.estado]}</b>
        <select
          className="form-input"
          defaultValue={sesion.estado}
          name="estadoVisible"
          disabled={cambiandoEstado}
          onChange={(event) => {
            const hidden = formaEstado.current?.querySelector<HTMLInputElement>('input[name="estado"]');
            if (hidden) hidden.value = event.target.value;
            formaEstado.current?.requestSubmit();
          }}
        >
          <option value="draft">Borrador</option>
          <option value="upcoming">Próxima</option>
          <option value="past">Realizada</option>
          <option value="cancelled">Cancelada</option>
        </select>
        <p className="session-admin-message" role="status">
          {resultadoEstado.error ?? resultadoEstado.exito}
        </p>
      </form>

      <section className="session-details-admin" data-admin-only="panel" id="sessionDetailsAdmin">
        <div className="session-details-admin-head">
          <div className="session-details-admin-copy">
            <span className="mini-kicker">DATOS DE LA SESIÓN</span>
            <b>Título, fecha y lugar</b>
            <small>Solo administración puede modificarlos.</small>
          </div>
          <button type="button" onClick={() => setEditorAbierto((abierto) => !abierto)}>
            {editorAbierto ? "Cerrar edición" : "Editar datos"}
          </button>
        </div>

        {editorAbierto && (
          <form action={guardarDatos} className="session-details-editor">
            <input name="sesion" type="hidden" value={sesion.id} />
            <input name="estado" type="hidden" value={sesion.estado} />
            <div className="session-details-grid">
              <label>
                TÍTULO
                <input defaultValue={sesion.titulo} name="episodio" required />
              </label>
              <label>
                PODCAST
                <input defaultValue={sesion.podcast ?? ""} name="podcast" />
              </label>
              <label>
                ENLACE
                <input defaultValue={sesion.url ?? ""} name="url" type="url" />
              </label>
              <label>
                FECHA
                <input defaultValue={sesion.fecha ?? ""} name="fecha" type="date" />
              </label>
              <label>
                INICIO
                <input defaultValue={sesion.inicio ?? ""} name="inicio" type="time" />
              </label>
              <label>
                FIN
                <input defaultValue={sesion.fin ?? ""} name="fin" type="time" />
              </label>
              <label>
                LUGAR
                <input defaultValue={sesion.lugar ?? ""} name="lugar" />
              </label>
            </div>
            <div className="admin-actions">
              <button disabled={guardandoDatos} type="submit">
                {guardandoDatos ? "Guardando…" : "Guardar cambios"}
              </button>
              <button type="button" onClick={() => setEditorAbierto(false)}>
                Cancelar
              </button>
            </div>
            <p className="session-admin-message" role="status">
              {resultadoDatos.error ?? resultadoDatos.exito}
            </p>
          </form>
        )}
      </section>
    </>
  );
}