"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  cambiarAvisos,
  cerrarCuenta,
  pedirCambioDeContrasena,
  type Resultado,
} from "@/app/(integrante)/club/acciones";

function Estado({ estado }: { estado: Resultado }) {
  if (!estado.error && !estado.exito) return null;
  return (
    <p className={estado.error ? "settings-message error" : "settings-message"} role="status">
      {estado.error ?? estado.exito}
    </p>
  );
}

/**
 * Las cinco filas de Ajustes del prototipo. Cada control es una acción real:
 * no imitamos interruptores ni flechas que no hagan nada.
 */
export function AjustesCuenta({
  recibeAvisos,
  rol,
}: {
  recibeAvisos: boolean;
  rol: string;
}) {
  const [avisos, accionAvisos, guardandoAvisos] = useActionState<Resultado, FormData>(cambiarAvisos, {});
  const [contrasena, accionContrasena, enviando] = useActionState<Resultado, FormData>(
    pedirCambioDeContrasena,
    {}
  );
  const [cuenta, accionCuenta, cerrando] = useActionState<Resultado, FormData>(cerrarCuenta, {});
  const [confirmarCierre, setConfirmarCierre] = useState(false);

  return (
    <div className="settings-list">
      <Link className="setting-row settings-link-row" href="/perfil">
        <span>
          <b>Editar perfil</b>
          <small>Nombre, foto, correo, teléfono, cumpleaños y gustos</small>
        </span>
        <b aria-hidden="true">›</b>
      </Link>

      <form action={accionAvisos} className="setting-row">
        <span>
          <b>Notificaciones por correo</b>
          <small>Recibir avisos importantes en el email de tu perfil</small>
        </span>
        <input name="avisos" type="hidden" value={recibeAvisos ? "no" : "si"} />
        <button
          aria-label="Cambiar notificaciones por correo"
          aria-pressed={recibeAvisos}
          className={`switch ${recibeAvisos ? "on" : ""}`}
          disabled={guardandoAvisos}
          type="submit"
        />
        <Estado estado={avisos} />
      </form>

      <form action={accionContrasena} className="setting-row">
        <span>
          <b>Cambiar contraseña</b>
          <small>Actualiza tu acceso</small>
        </span>
        <button className="settings-chevron" disabled={enviando} type="submit" aria-label="Cambiar contraseña">
          ›
        </button>
        <Estado estado={contrasena} />
      </form>

      <div className="setting-row">
        <span>
          <b>Rol de tu cuenta</b>
          <small>El acceso depende de tu cuenta</small>
        </span>
        <button className="link" disabled title="El rol depende de tu cuenta" type="button">
          {rol}
        </button>
      </div>

      <form action={accionCuenta} className="setting-row settings-close-row">
        <span>
          <b>Cerrar mi cuenta</b>
          <small>Podrá recuperarse mediante administración</small>
        </span>
        {confirmarCierre ? (
          <span className="settings-close-confirm">
            <small>¿Cerrar sesión y suspender esta cuenta?</small>
            <button disabled={cerrando} type="submit">
              {cerrando ? "Cerrando…" : "Sí, cerrar"}
            </button>
            <button disabled={cerrando} onClick={() => setConfirmarCierre(false)} type="button">
              Cancelar
            </button>
          </span>
        ) : (
          <button
            className="settings-chevron"
            onClick={() => setConfirmarCierre(true)}
            type="button"
            aria-label="Cerrar mi cuenta"
          >
            ›
          </button>
        )}
        <Estado estado={cuenta} />
      </form>
    </div>
  );
}
