"use client";

import { useActionState } from "react";
import { cargarHistorial, type Resultado } from "@/app/(admin)/admin/acciones";

/**
 * Sube el registro del club. El archivo es el mismo que se descarga, así que
 * el botón vive debajo de "Descargar Excel": primero se baja el formato, se
 * llena, y se vuelve a subir.
 */
export function CargarHistorial() {
  const [estado, cargar, cargando] = useActionState<Resultado, FormData>(cargarHistorial, {});

  return (
    <form action={cargar} className="admin-history-upload">
      <label className="admin-history-upload-btn" htmlFor="libroHistorial">
        {cargando ? "Cargando…" : "↑ Cargar Excel"}
      </label>
      <input
        accept=".xlsx"
        id="libroHistorial"
        name="libro"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        type="file"
      />
      <small>
        Sube el excel con el contenido, solo de las discucharlas que quieras que se cree una ficha
        nueva de forma automática.
      </small>
      {(estado.error ?? estado.exito) && (
        <p className="club-message" role="status">
          {estado.error ?? estado.exito}
        </p>
      )}
    </form>
  );
}
