"use client";

import { useActionState } from "react";
import { cambiarContrasena, type Resultado } from "@/app/(integrante)/club/acciones";

/** Cambio de contraseña dentro de la sesión, sin depender de un correo. */
export function FormularioContrasena() {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(cambiarContrasena, {});

  return (
    <form action={accion} className="content-card password-change-card">
      <label>
        Contraseña actual
        <input autoComplete="current-password" className="form-input" name="actual" required type="password" />
      </label>
      <label>
        Contraseña nueva
        <input
          autoComplete="new-password"
          className="form-input"
          minLength={8}
          name="nueva"
          required
          type="password"
        />
      </label>
      <label>
        Repite la contraseña nueva
        <input
          autoComplete="new-password"
          className="form-input"
          minLength={8}
          name="confirmacion"
          required
          type="password"
        />
      </label>
      {(estado.error ?? estado.exito) && (
        <p className={estado.error ? "password-change-message error" : "password-change-message"} role="status">
          {estado.error ?? estado.exito}
        </p>
      )}
      <button className="new" disabled={pendiente} type="submit">
        {pendiente ? "Actualizando…" : "Actualizar contraseña"}
      </button>
    </form>
  );
}
