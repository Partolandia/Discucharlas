"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { aceptarInvitacion, type Resultado } from "@/app/invitacion/acciones";
import { Aviso } from "@/components/ui/Aviso";
import { InputContrasena } from "@/components/ui/InputContrasena";

export function FormularioInvitacion({
  token,
  nombre,
  correo,
}: {
  token: string;
  nombre: string;
  /** Los ingresos antiguos traían el correo puesto por administración. */
  correo?: string | null;
}) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(aceptarInvitacion, {});

  /*
   * Los campos van controlados a propósito. React vacía el formulario en cuanto
   * termina la acción, y aquí la acción termina cada vez que un dato no pasa:
   * sin esto, un correo mal escrito borraba todo lo demás.
   */
  const [valores, setValores] = useState({
    nombre,
    apellido: "",
    email: correo ?? "",
    telefono: "",
    password: "",
    confirmacion: "",
  });

  const escribir = (campo: keyof typeof valores) => (e: { target: { value: string } }) =>
    setValores((previo) => ({ ...previo, [campo]: e.target.value }));

  // El campo señalado se queda esperando el dedo: es el único que hay que tocar.
  const formulario = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!estado.campo) return;
    const campo = formulario.current?.elements.namedItem(estado.campo);
    if (campo instanceof HTMLInputElement) {
      campo.focus();
      campo.select();
    }
  }, [estado]);

  const marcado = (campo: string) =>
    estado.campo === campo ? "form-input campo-con-error" : "form-input";

  return (
    <form action={accion} className="member-invite-form-card" ref={formulario}>
      <input type="hidden" name="token" value={token} />

      <div className="member-invite-form-head">
        <div>
          <div className="eyebrow">CREAR TU CUENTA</div>
          <h2>Cuéntanos de ti</h2>
        </div>
        <span className="member-invite-step">1 / 1</span>
      </div>
      <p className="member-invite-form-intro">
        Los datos con * son necesarios para crear tu cuenta.
      </p>

      <div className="member-invite-grid two">
        <label>
          Nombre*
          <input
            className={marcado("nombre")}
            name="nombre"
            autoComplete="given-name"
            value={valores.nombre}
            onChange={escribir("nombre")}
            required
            maxLength={80}
          />
        </label>
        <label>
          Apellido
          <input
            className={marcado("apellido")}
            name="apellido"
            autoComplete="family-name"
            value={valores.apellido}
            onChange={escribir("apellido")}
            maxLength={80}
          />
        </label>
      </div>

      <label>
        Correo electrónico*
        <input
          className={marcado("email")}
          name="email"
          type="email"
          autoComplete="email"
          value={valores.email}
          onChange={escribir("email")}
          readOnly={Boolean(correo)}
          required
        />
        <small>Con este correo entrarás al club.</small>
      </label>

      <label>
        Teléfono / WhatsApp*
        <input
          className={marcado("telefono")}
          name="telefono"
          type="tel"
          autoComplete="tel"
          value={valores.telefono}
          onChange={escribir("telefono")}
          required
          maxLength={40}
        />
        <small>Solo lo ven las administradoras del club.</small>
      </label>

      <div className="member-invite-grid two">
        <label>
          Contraseña*
          <InputContrasena
            className={marcado("password")}
            name="password"
            autoComplete="new-password"
            value={valores.password}
            onChange={escribir("password")}
            required
          />
        </label>
        <label>
          Confirmar contraseña*
          <InputContrasena
            className={marcado("confirmacion")}
            name="confirmacion"
            autoComplete="new-password"
            value={valores.confirmacion}
            onChange={escribir("confirmacion")}
            required
          />
        </label>
      </div>
      <small>Al menos 8 caracteres.</small>

      {estado.error && <Aviso>{estado.error}</Aviso>}

      <button className="new member-invite-create" type="submit" disabled={pendiente}>
        {pendiente ? "Creando tu cuenta…" : "Crear mi cuenta"}
      </button>
    </form>
  );
}
