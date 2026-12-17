"use client";

import { useActionState } from "react";
import { subirFoto, borrarFoto, type Resultado } from "@/app/(integrante)/discucharla/acciones";

export type Foto = { id: string; url: string; mia: boolean; autora: string };

/**
 * Las fotos del encuentro. Sube cualquier integrante, de una o de varias a la
 * vez; quitar solo puede quien la subió (y administración, vía RLS).
 */
export function FotosDelEvento({
  sesion,
  fotos,
  puedeBorrarTodo,
}: {
  sesion: string;
  fotos: Foto[];
  puedeBorrarTodo: boolean;
}) {
  const [estado, subir, subiendo] = useActionState<Resultado, FormData>(subirFoto, {});
  const [borrado, quitar] = useActionState<Resultado, FormData>(borrarFoto, {});

  return (
    <section className="content-card session-card session-photos">
      <span className="mini-kicker">MEMORIA EN IMÁGENES</span>
      <h2>Fotos del evento</h2>

      {fotos.length > 0 ? (
        <div className="session-photos-grid">
          {fotos.map((f) => (
            <figure key={f.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={`Foto de ${f.autora}`} src={f.url} />
              {(f.mia || puedeBorrarTodo) && (
                <form action={quitar}>
                  <input name="foto" type="hidden" value={f.id} />
                  <button aria-label="Quitar foto" type="submit">
                    ×
                  </button>
                </form>
              )}
            </figure>
          ))}
        </div>
      ) : (
        <div className="empty-gallery">Todavía no hay fotos del encuentro.</div>
      )}

      <form action={subir} className="session-photos-upload">
        <input name="sesion" type="hidden" value={sesion} />
        <label className="mini-btn primary" htmlFor="fotosDelEvento">
          Subir foto
        </label>
        <input
          accept="image/*"
          id="fotosDelEvento"
          multiple
          name="fotos"
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          type="file"
        />
        {subiendo && <small>Subiendo…</small>}
      </form>

      {(estado.error ?? estado.exito ?? borrado.error) && (
        <p className="club-message" role="status">
          {estado.error ?? estado.exito ?? borrado.error}
        </p>
      )}
    </section>
  );
}
