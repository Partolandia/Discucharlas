"use client";

import { useState } from "react";

/**
 * Estado de la ficha nueva. Solo puede haber una Discucharla próxima, así que
 * cuando el puesto ya está ocupado hay que decidir qué pasa con la anterior
 * antes de guardar: la base rechaza la activación si siguen las dos.
 */
export function EstadoNuevaFicha({
  inicial,
  proximaActual,
}: {
  inicial: "draft" | "upcoming" | "past" | "cancelled";
  proximaActual: string | null;
}) {
  const [estado, setEstado] = useState(inicial);
  const releva = estado === "upcoming" && proximaActual;

  return (
    <>
      <div className="create-field">
        <label htmlFor="createState">ESTADO</label>
        <select
          className="form-input"
          id="createState"
          name="estado"
          value={estado}
          onChange={(e) => setEstado(e.target.value as typeof estado)}
        >
          <option value="draft">Borrador</option>
          <option value="upcoming">Próxima</option>
          <option value="past">Realizada</option>
          <option value="cancelled">Cancelada</option>
        </select>
        <small className="field-help" id="createStateHelp">
          Borrador: solo administración puede verla.
        </small>
      </div>

      {releva && (
        <fieldset className="create-field create-relevo">
          <legend>¿QUÉ HACEMOS CON «{proximaActual}»?</legend>
          <small className="field-help">
            Ya es la próxima Discucharla y solo puede haber una.
          </small>
          <label>
            <input defaultChecked name="relevo" type="radio" value="past" />
            Marcarla como realizada
          </label>
          <label>
            <input name="relevo" type="radio" value="cancelled" />
            Cancelarla
          </label>
          <label>
            <input name="relevo" type="radio" value="propuesta" />
            Devolverla a las propuestas de podcast
          </label>
        </fieldset>
      )}
    </>
  );
}
