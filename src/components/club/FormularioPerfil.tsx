"use client";

import { useActionState } from "react";
import { guardarPerfil, type Resultado } from "@/app/(integrante)/club/acciones";
import { ACENTOS, acentoDe } from "@/lib/nombres";
import type { Perfil } from "@/lib/sesion";

export function FormularioPerfil({ perfil }: { perfil: Perfil }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarPerfil, {});

  return (
    <form action={accion} className="content-card profile-edit-card" id="profileEditCard">
      <div className="profile-edit-head">
        <div>
          <span className="mini-kicker">MI CUENTA</span>
          <h2>Editar perfil</h2>
          <p>
            Estos son los datos que forman parte de tu cuenta. Correo y teléfono no se muestran en
            tu perfil público.
          </p>
        </div>
      </div>

      <div className="profile-edit-grid">
        <label>
          Nombre
          <input
            className="form-input"
            id="profileEditName"
            name="nombre"
            type="text"
            autoComplete="given-name"
            defaultValue={perfil.first_name}
            required
            maxLength={80}
          />
        </label>
        <label>
          Apellido
          <input
            className="form-input"
            name="apellido"
            type="text"
            autoComplete="family-name"
            defaultValue={perfil.last_name ?? ""}
            maxLength={80}
          />
        </label>
        <label>
          Teléfono
          <input
            className="form-input"
            id="profileEditPhone"
            name="telefono"
            type="tel"
            autoComplete="tel"
            defaultValue={perfil.phone ?? ""}
            maxLength={40}
          />
        </label>
        <label>
          Correo electrónico
          <input
            className="form-input profile-email-input"
            defaultValue={perfil.email}
            id="profileEditEmail"
            readOnly
            type="email"
          />
          <small className="profile-email-nota">
            El correo identifica tu cuenta. Para cambiarlo, escríbele a administración.
          </small>
        </label>
        <label>
          Cumpleaños · día
          <input
            className="form-input"
            id="profileEditBirthday"
            name="dia"
            type="number"
            min={1}
            max={31}
            defaultValue={perfil.birthday_day ?? ""}
          />
        </label>
        <label>
          Cumpleaños · mes
          <input
            className="form-input"
            name="mes"
            type="number"
            min={1}
            max={12}
            inputMode="numeric"
            placeholder="01–12"
            defaultValue={perfil.birthday_month ?? ""}
          />
        </label>
        <label className="profile-edit-wide">
          Intereses / gustos
          <textarea
            className="form-input"
            id="profileEditInterests"
            name="intereses"
            rows={3}
            maxLength={1000}
            defaultValue={perfil.interests ?? ""}
            placeholder="La historia oral, el cine iraní, cocinar sin receta…"
          />
        </label>
      </div>

      {/* El círculo con tus iniciales te representa en el club y en Comunidad,
          así que el color lo eliges tú. */}
      <fieldset className="profile-color">
        <legend>Color de tu círculo</legend>
        <div className="profile-color-opciones">
          {ACENTOS.map((c) => (
            <label key={c.valor} style={{ ["--color-muestra" as string]: c.valor }}>
              <input
                defaultChecked={(perfil.avatar_color ?? acentoDe(perfil.id)) === c.valor}
                name="color"
                type="radio"
                value={c.valor}
              />
              <span aria-hidden="true" />
              <small>{c.nombre}</small>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="setting-row">
        <input
          type="checkbox"
          name="avisos"
          value="si"
          defaultChecked={perfil.email_notifications}
        />
        <span>
          Quiero avisos por correo cuando se agende una discucharla o se abra una votación.
        </span>
      </label>

      {(estado.error ?? estado.exito) && (
        <p className="club-message" role="status" aria-live="polite">
          {estado.error ?? estado.exito}
        </p>
      )}

      <div className="profile-edit-actions">
        <button className="mini-btn primary" id="saveProfileDataBtn" type="submit" disabled={pendiente}>
          {pendiente ? "Guardando…" : "Guardar cambios"}
        </button>
        <button className="mini-btn" id="resetProfileDataBtn" type="reset" disabled={pendiente}>
          Cancelar cambios
        </button>
      </div>
    </form>
  );
}
