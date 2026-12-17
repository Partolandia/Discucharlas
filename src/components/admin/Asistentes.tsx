"use client";

import { useActionState, useState } from "react";
import { guardarAsistencia, type Resultado } from "@/app/(admin)/admin/acciones";

export type Asistente = {
  id: string;
  nombre: string;
  /** Confirmó que venía en la ficha de la próxima Discucharla. */
  confirmo: boolean;
  /** Administración ya la registró como presente. */
  vino: boolean;
};

/**
 * Quiénes vinieron de verdad. Mientras la Discucharla es próxima se llena sola
 * con quienes confirmaron; al pasar a realizada se edita y se guarda, porque
 * siempre llega alguien que no había dicho nada y falta alguien que sí.
 */
export function Asistentes({
  sesion,
  integrantes,
  realizada,
}: {
  sesion: string;
  integrantes: Asistente[];
  realizada: boolean;
}) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarAsistencia, {});
  const registradas = integrantes.filter((i) => i.vino);
  const [editando, setEditando] = useState(realizada && registradas.length === 0);

  const confirmadas = integrantes.filter((i) => i.confirmo);
  const lista = registradas.length > 0 ? registradas : confirmadas;

  if (!editando) {
    return (
      <section className="club-panel session-attendees" data-admin-only="panel">
        <h3>Asistentes</h3>
        <p className="club-muted">
          {registradas.length > 0
            ? `${registradas.length} ${registradas.length === 1 ? "persona vino" : "personas vinieron"}.`
            : `${confirmadas.length} ${confirmadas.length === 1 ? "confirmada" : "confirmadas"} hasta ahora.`}
        </p>
        <ul className="session-attendees-list">
          {lista.length > 0 ? (
            lista.map((i) => <li key={i.id}>{i.nombre}</li>)
          ) : (
            <li className="club-muted">Todavía nadie.</li>
          )}
        </ul>
        <button className="mini-btn" onClick={() => setEditando(true)} type="button">
          Editar
        </button>
      </section>
    );
  }

  return (
    <form action={accion} className="club-panel session-attendees" data-admin-only="panel">
      <h3>Asistentes</h3>
      <p className="club-muted">
        Vienen marcadas quienes confirmaron. Agrega a quien llegó sin avisar y quita a quien no
        vino.
      </p>
      <input name="sesion" type="hidden" value={sesion} />

      <div className="session-attendees-grid">
        {integrantes.map((i) => (
          <label className="club-option" key={i.id}>
            <input
              defaultChecked={registradas.length > 0 ? i.vino : i.confirmo}
              name="asistente"
              type="checkbox"
              value={i.id}
            />
            <span>{i.nombre}</span>
          </label>
        ))}
      </div>

      {(estado.error ?? estado.exito) && (
        <p className="club-message" role="status">
          {estado.error ?? estado.exito}
        </p>
      )}

      <div className="session-attendees-actions">
        <button className="mini-btn primary" disabled={pendiente} type="submit">
          {pendiente ? "Guardando…" : "Guardar asistentes"}
        </button>
        <button className="mini-btn" onClick={() => setEditando(false)} type="button">
          Cerrar
        </button>
      </div>
    </form>
  );
}
