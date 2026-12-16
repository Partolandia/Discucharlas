"use client";

import { useActionState } from "react";
import { guardarPerfilDeOtra, type Resultado } from "@/app/(integrante)/club/acciones";

type Datos = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  interests: string | null;
  birthday_day: number | null;
  birthday_month: number | null;
};

/**
 * La ficha de otra integrante vista por administración: los mismos campos del
 * perfil propio, para poder completarlos cuando quedaron a medias.
 */
export function FichaDeIntegrante({ integrante }: { integrante: Datos }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarPerfilDeOtra, {});

  return (
    <form action={accion} className="content-card member-profile-card" data-admin-only="panel">
      <h2>Datos de la ficha</h2>
      <input name="integrante" type="hidden" value={integrante.id} />

      <div className="profile-edit-grid">
        <label>
          Nombre
          <input
            className="form-input"
            defaultValue={integrante.first_name ?? ""}
            maxLength={80}
            name="nombre"
            required
            type="text"
          />
        </label>
        <label>
          Apellido
          <input
            className="form-input"
            defaultValue={integrante.last_name ?? ""}
            maxLength={80}
            name="apellido"
            type="text"
          />
        </label>
        <label>
          Cumpleaños · día
          <input
            className="form-input"
            defaultValue={integrante.birthday_day ?? ""}
            max={31}
            min={1}
            name="dia"
            type="number"
          />
        </label>
        <label>
          Cumpleaños · mes
          <input
            className="form-input"
            defaultValue={integrante.birthday_month ?? ""}
            max={12}
            min={1}
            name="mes"
            placeholder="01–12"
            type="number"
          />
        </label>
        <label className="profile-edit-wide">
          Intereses / gustos
          <textarea
            className="form-input"
            defaultValue={integrante.interests ?? ""}
            maxLength={1000}
            name="intereses"
            placeholder="La historia oral, el cine iraní, cocinar sin receta…"
            rows={3}
          />
        </label>
      </div>

      {(estado.error ?? estado.exito) && (
        <p className="club-message" role="status" aria-live="polite">
          {estado.error ?? estado.exito}
        </p>
      )}

      <div className="profile-edit-actions">
        <button className="mini-btn primary" data-admin-only="control" disabled={pendiente} type="submit">
          {pendiente ? "Guardando…" : "Guardar cambios"}
        </button>
        <button className="mini-btn" disabled={pendiente} type="reset">
          Cancelar cambios
        </button>
      </div>
    </form>
  );
}
