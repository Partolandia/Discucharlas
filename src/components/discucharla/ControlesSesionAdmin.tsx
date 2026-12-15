"use client";

import { useActionState, useRef, useState } from "react";
import {
  actualizarFichaDiscucharla,
  cambiarPortadaDiscucharla,
  guardarEncuadre,
  quitarPortadaDiscucharla,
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
  focusX: number;
  focusY: number;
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
  const archivo = useRef<HTMLInputElement>(null);
  const formaPortada = useRef<HTMLFormElement>(null);
  const formaEstado = useRef<HTMLFormElement>(null);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [ajuste, setAjuste] = useState<"ficha" | "miniatura" | null>(null);
  const [resultadoPortada, cambiarPortada, subiendo] = useActionState<Resultado, FormData>(
    cambiarPortadaDiscucharla,
    {},
  );
  const [resultadoQuitar, quitarPortada, quitando] = useActionState<Resultado, FormData>(
    quitarPortadaDiscucharla,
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
  const [resultadoEncuadre, guardarAjuste, guardandoAjuste] = useActionState<Resultado, FormData>(
    guardarEncuadre,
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
      <section className="session-cover-admin" data-admin-only="panel" id="sessionCoverAdmin">
        <div className="session-cover-admin-copy">
          <span className="mini-kicker">PORTADA DE LA SESIÓN</span>
          <b>Imagen de la Discucharla</b>
          <small>Solo administración puede modificarla.</small>
        </div>
        <div className="session-cover-admin-actions">
          <form action={cambiarPortada} ref={formaPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <input
              accept="image/jpeg,image/png,image/webp,image/avif"
              hidden
              id="sessionCoverEditInput"
              name="portada"
              ref={archivo}
              type="file"
              onChange={() => formaPortada.current?.requestSubmit()}
            />
            <label className="session-admin-button" htmlFor="sessionCoverEditInput">
              {subiendo ? "Cambiando…" : "Cambiar imagen"}
            </label>
          </form>
          <form action={quitarPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <button disabled={quitando} type="submit">
              {quitando ? "Quitando…" : "Quitar imagen"}
            </button>
          </form>
          <button type="button" onClick={() => setAjuste("ficha")}>
            Ajustar imagen en ficha
          </button>
          <button type="button" onClick={() => setAjuste("miniatura")}>
            Ajustar miniatura
          </button>
        </div>
        <p className="session-admin-message" role="status">
          {resultadoPortada.error ?? resultadoPortada.exito ?? resultadoQuitar.error ?? resultadoQuitar.exito}
        </p>
        {ajuste && (
          <form action={guardarAjuste} className="session-cover-focus">
            <input name="sesion" type="hidden" value={sesion.id} />
            <b>{ajuste === "ficha" ? "Encuadre de la imagen en ficha" : "Encuadre de la miniatura"}</b>
            <p>Elige qué zona de la portada se debe conservar al recortarla.</p>
            <label>
              IZQUIERDA ↔ DERECHA
              <input defaultValue={sesion.focusX} max={100} min={0} name="x" type="range" />
            </label>
            <label>
              ARRIBA ↔ ABAJO
              <input defaultValue={sesion.focusY} max={100} min={0} name="y" type="range" />
            </label>
            <div className="admin-actions">
              <button disabled={guardandoAjuste} type="submit">
                {guardandoAjuste ? "Guardando…" : "Guardar encuadre"}
              </button>
              <button type="button" onClick={() => setAjuste(null)}>
                Cancelar
              </button>
            </div>
            <p className="session-admin-message" role="status">
              {resultadoEncuadre.error ?? resultadoEncuadre.exito}
            </p>
          </form>
        )}
      </section>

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
