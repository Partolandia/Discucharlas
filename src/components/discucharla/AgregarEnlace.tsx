"use client";

import { useActionState, useRef, useEffect, useState } from "react";
import {
  agregarEnlace,
  agregarImagen,
  type Resultado,
} from "@/app/(integrante)/discucharla/acciones";
export function AgregarEnlace({ sesion }: { sesion: string }) {
  const [estado, accion] = useActionState<Resultado, FormData>(agregarEnlace, {});
  const [imagen, subirImagen, subiendo] = useActionState<Resultado, FormData>(agregarImagen, {});
  const [abierto, setAbierto] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!estado.error) formulario.current?.reset();
  }, [estado]);

  // Subir imagen vive fuera del formulario de enlace: son dos maneras de
  // sumar material y ninguna debería esconder a la otra.
  const subida = (
    <form action={subirImagen} className="media-upload">
      <input name="sesion" type="hidden" value={sesion} />
      <label htmlFor="material-imagen">{subiendo ? "Subiendo…" : "⤒ Subir imagen"}</label>
      <input
        accept="image/*"
        id="material-imagen"
        name="imagen"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        type="file"
      />
      {(imagen.error ?? imagen.exito) && (
        <p className="club-message" role="status">
          {imagen.error ?? imagen.exito}
        </p>
      )}
    </form>
  );

  if (!abierto) {
    return (
      <div className="media-actions">
        <button type="button" onClick={() => setAbierto(true)}>
          ＋ Agregar material
        </button>
        {subida}
      </div>
    );
  }

  return (
    <>
    <form ref={formulario} action={accion}>
      <input type="hidden" name="sesion" value={sesion} />
      <label className="club-label" htmlFor="material-titulo">
        TÍTULO
      </label>
      <input
        className="form-input"
        id="material-titulo"
        name="titulo"
        required
        maxLength={160}
        placeholder="El artículo que mencionamos"
      />
      <label className="club-label" htmlFor="material-url">
        ENLACE
      </label>
      <input
        className="form-input"
        id="material-url"
        name="url"
        type="url"
        required
        placeholder="https://"
      />
      <div className="media-actions">
        <button type="submit">Compartir</button>
        <button type="button" onClick={() => setAbierto(false)}>
          Cancelar
        </button>
      </div>
      {estado.error && (
        <p className="club-message" role="status">
          {estado.error}
        </p>
      )}
    </form>
    <div className="media-actions">{subida}</div>
    </>
  );
}
