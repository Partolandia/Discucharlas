"use client";

import { useActionState } from "react";
import { calificarEpisodio, type Resultado } from "@/app/(integrante)/discucharla/acciones";
import { RUBROS, type Rubro } from "@/lib/dominio";

const VALORES = [1, 2, 3, 4, 5];

export type Promedios = Record<Rubro, number | null>;

/**
 * Calificación por rubros. Cada estrella es un envío: así se puede votar un
 * rubro, cerrar la app y volver por el resto.
 */
export function Calificacion({
  sesion,
  mias,
  promedios,
  promedio,
}: {
  sesion: string;
  mias: Promedios;
  promedios: Promedios;
  promedio: number | null;
}) {
  const [estado, accion, pendiente] = useActionState<Resultado, FormData>(calificarEpisodio, {});

  return (
    <form action={accion} className="content-card session-card club-rating">
      <input type="hidden" name="sesion" value={sesion} />
      <span className="mini-kicker">CALIFICACIÓN PROMEDIO</span>
      <p className="rating-average">
        {promedio !== null ? (
          <>
            <strong>{promedio}</strong>
            <small>de 5</small>
          </>
        ) : (
          <small>Todavía nadie califica esta Discucharla.</small>
        )}
      </p>

      <div className="rating-rubros">
        {RUBROS.map((r) => {
          const mia = mias[r.clave] ?? 0;
          return (
            <div className="rating-rubro" key={r.clave}>
              <div className="rating-rubro-head">
                <b>{r.titulo}</b>
                <span>Promedio: {promedios[r.clave] ?? "—"}</span>
              </div>
              <fieldset className="club-stars" disabled={pendiente}>
                <legend className="sr-only">{r.titulo}, de 1 a 5</legend>
                {VALORES.map((v) => (
                  <button
                    aria-label={`${r.titulo}: ${v} estrellas`}
                    aria-pressed={mia === v}
                    className={mia >= v ? "on" : undefined}
                    key={v}
                    name="voto"
                    type="submit"
                    value={`${r.clave}:${v}`}
                  >
                    ★
                  </button>
                ))}
              </fieldset>
              <small className="rating-rubro-nota">{r.explicacion}</small>
            </div>
          );
        })}
      </div>

      <p className="club-muted">Tu calificación puede cambiar. Lo que se ve es el promedio.</p>
      <p className="club-message" role="status" aria-live="polite">
        {estado.error}
      </p>
    </form>
  );
}
