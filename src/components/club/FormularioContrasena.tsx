"use client";

import { useActionState } from "react";
import { cambiarContrasena, type Resultado } from "@/app/(integrante)/club/acciones";
import { InputContrasena } from "@/components/ui/InputContrasena";

/** Cambio de contraseña dentro de la sesión, sin depender de un correo. */
export function FormularioContrasena() {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(cambiarContrasena, {});

  return (
    <form action={accion} className="content-card password-change-card">
      <label>
        Contraseña actual
        <InputContrasena autoComplete="current-password" className="form-input" name="actual" required />
      </label>
      <label>
        Contraseña nueva
        <InputContrasena
          autoComplete="new-password"
          className="form-input"
          minLength={8}
          name="nueva"
          required
        />
      </label>
      <label>
        Repite la contraseña nueva
        <InputContrasena
          autoComplete="new-password"
          className="form-input"
          minLength={8}
          name="confirmacion"
          required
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
