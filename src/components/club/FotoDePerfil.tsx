"use client";

import { useActionState, useRef } from "react";
import { guardarFotoDePerfil, type Resultado } from "@/app/(integrante)/club/acciones";

/** `#profilePhotoControls` del prototipo: cambiar o quitar la foto. */
export function FotoDePerfil({ tieneFoto }: { tieneFoto: boolean }) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(guardarFotoDePerfil, {});
  const archivo = useRef<HTMLInputElement>(null);

  return (
    <form action={accion} id="profilePhotoControls">
      {/* Elegir archivo ya guarda: el prototipo no pide confirmar. */}
      <input
        accept="image/jpeg,image/png,image/webp,image/avif"
        id="profilePhotoInput"
        name="foto"
        ref={archivo}
        type="file"
        onChange={(e) => {
          if (e.target.files?.length) e.currentTarget.form?.requestSubmit();
        }}
      />

      {/* Son enlaces y no botones: encima de la foto la tapaban, y debajo un
          botón sólido pesa más que la imagen. */}
      <button
        disabled={pendiente}
        id="changeProfilePhotoBtn"
        type="button"
        onClick={() => archivo.current?.click()}
      >
        Cambiar imagen
      </button>

      <button
        className="secondary"
        disabled={pendiente}
        hidden={!tieneFoto}
        id="removeProfilePhotoBtn"
        name="quitar"
        type="submit"
        value="1"
      >
        Quitar imagen
      </button>

      {(estado.error ?? estado.exito) && (
        <p className="club-message" role="status" aria-live="polite">
          {estado.error ?? estado.exito}
        </p>
      )}
    </form>
  );
}
