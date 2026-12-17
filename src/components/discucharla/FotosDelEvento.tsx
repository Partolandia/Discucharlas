"use client";

import { useActionState, useState } from "react";
import { subirFoto, borrarFoto, type Resultado } from "@/app/(integrante)/discucharla/acciones";

export type Foto = { id: string; url: string; mia: boolean; autora: string };

/**
 * Las memorias del encuentro. Sube cualquier integrante, de una o de varias a
 * la vez; quitar solo puede quien la subió (y administración, vía RLS). La
 * cuadrícula se queda chica a propósito: con cuarenta fotos la ficha dejaría
 * de leerse, así que se recorre y cada una se abre en grande al tocarla.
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
  const [abierta, setAbierta] = useState<Foto | null>(null);

  return (
    <section className="content-card session-card session-photos">
      <span className="mini-kicker">MEMORIA EN IMÁGENES</span>
      <h2>Memorias del evento</h2>
      <p className="club-muted">
        {fotos.length > 0
          ? `${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}. Toca una para verla en grande.`
          : "Sube las fotos que tomaste y mira las que subieron las demás."}
      </p>

      {fotos.length > 0 ? (
        <div className="session-photos-grid">
          {fotos.map((f) => (
            <figure key={f.id}>
              <button onClick={() => setAbierta(f)} type="button">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={`Foto de ${f.autora}`} loading="lazy" src={f.url} />
              </button>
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
          {subiendo ? "Subiendo…" : "Subir foto"}
        </label>
        <input
          accept="image/*"
          id="fotosDelEvento"
          multiple
          name="fotos"
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          type="file"
        />
      </form>

      {(estado.error ?? estado.exito ?? borrado.error) && (
        <p className="club-message" role="status">
          {estado.error ?? estado.exito ?? borrado.error}
        </p>
      )}

      {abierta && (
        <div
          className="session-photo-viewer"
          onClick={() => setAbierta(null)}
          role="presentation"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={`Foto de ${abierta.autora}`} src={abierta.url} />
          <span>{abierta.autora}</span>
          <button aria-label="Cerrar" type="button">
            ×
          </button>
        </div>
      )}
    </section>
  );
}
