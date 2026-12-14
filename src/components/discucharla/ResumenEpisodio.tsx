"use client";

import { useActionState, useState } from "react";
import { guardarResumen, type Resultado } from "@/app/(integrante)/discucharla/acciones";

/**
 * El resumen del episodio: lo lee todo el club y lo escribe administración.
 *
 * El texto publicado va en la tarjeta de siempre; la parte editable cuelga
 * debajo en un panel aparte, para que se vea de un vistazo qué es lo que
 * aparece para todas y qué es lo que solo puedes tocar tú.
 */
export function ResumenEpisodio({
  sesion,
  resumen,
  esAdmin,
}: {
  sesion: string;
  resumen: string | null;
  esAdmin: boolean;
}) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarResumen, {});
  const [editando, setEditando] = useState(false);

  return (
    <section className="content-card session-card session-card-summary">
      <div className="session-card-icon">“</div>
      <span className="mini-kicker">RESUMEN</span>
      <h2>De qué trata este episodio</h2>
      <div>
        {resumen ? (
          <p style={{ whiteSpace: "pre-line" }}>{resumen}</p>
        ) : (
          <p className="compact-empty">
            {esAdmin
              ? "Todavía no hay resumen. Escríbelo aquí abajo y lo verá todo el club."
              : "Aún no agregamos el resumen de este episodio."}
          </p>
        )}
      </div>

      {esAdmin && (
        <div className="admin-inline-editor" data-admin-only="panel">
          <p className="admin-inline-note">
            Esto lo escribes tú; el resumen que guardes lo ve todo el club.
          </p>

          {editando ? (
            <form action={accion}>
              <input type="hidden" name="sesion" value={sesion} />
              <textarea
                className="note-box"
                name="texto"
                defaultValue={resumen ?? ""}
                maxLength={5000}
                placeholder="¿De qué trata este episodio?"
              />
              <div className="admin-inline-actions">
                <button className="club-button" type="submit" disabled={pendiente}>
                  {pendiente ? "Guardando…" : "Guardar"}
                </button>
                <button
                  className="club-button secondary"
                  type="button"
                  onClick={() => setEditando(false)}
                  disabled={pendiente}
                >
                  Cancelar
                </button>
              </div>
              {estado.error && <div className="save-state">{estado.error}</div>}
              {estado.exito && <div className="save-state">{estado.exito}</div>}
            </form>
          ) : (
            <div className="admin-inline-actions">
              <button className="club-button" type="button" onClick={() => setEditando(true)}>
                Editar
              </button>
              {estado.exito && <span className="save-state">{estado.exito}</span>}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
