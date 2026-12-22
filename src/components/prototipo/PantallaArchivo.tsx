"use client";

import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { Backline } from "@/components/prototipo/Backline";

export type FichaArchivo = {
  id: string;
  titulo: string;
  meta: string;
  /** Para el rótulo que separa un año de otro; null si no tiene fecha. */
  anio: string | null;
  estado: "draft" | "upcoming" | "past" | "cancelled";
  portada: string | null;
};

const ETIQUETA = {
  draft: "BORRADOR",
  upcoming: "PRÓXIMA",
  past: "REALIZADA",
  cancelled: "CANCELADA",
} as const;

const FILTROS = [
  { id: "all", texto: "Todas" },
  { id: "upcoming", texto: "Próximas" },
  { id: "past", texto: "Realizadas" },
  { id: "cancelled", texto: "Canceladas" },
] as const;

/** Las borradoras solo existen para administración, igual que en RLS. */
const FILTRO_BORRADOR = { id: "draft", texto: "Borradores" } as const;

/** Pantalla "Historial de Discucharlas" del prototipo v2. */
export function PantallaArchivo({
  fichas,
  esAdmin,
}: {
  fichas: FichaArchivo[];
  esAdmin: boolean;
}) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<string>("all");

  const visibles = fichas.filter((f) => filtro === "all" || f.estado === filtro);

  return (
    <section className="page archive-editorial-page active" id="archivo">
      <Backline a="/inicio" texto="Volver a Inicio" clase="backline-home" />

      <header className="archive-editorial-head">
        <div className="archive-head-copy">
          <div className="eyebrow">NUESTRA HISTORIA</div>
          <h1>Historial de Discucharlas</h1>
          <p>Los episodios, conversaciones y encuentros que ya forman parte del club.</p>
        </div>
        <div aria-hidden="true" className="archive-head-mark">
          D
        </div>
      </header>

      {/* Crear queda fuera de la fila que se desplaza: los filtros pueden
          crecer, pero el botón tiene que seguir a la vista. */}
      <div className="archive-tabs-row">
        <div className="archive-tabs archive-tabs-editorial" id="archiveTabs">
          {[...FILTROS, ...(esAdmin ? [FILTRO_BORRADOR] : [])].map((f) => (
            <button
              key={f.id}
              className={filtro === f.id ? "active" : undefined}
              data-filter={f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.texto}
            </button>
          ))}
        </div>

        {/*
         * Hasta ahora una ficha solo nacía de una votación ganada. Cuando nadie
         * propone, o solo hay una opción, se crea desde aquí.
         */}
        {esAdmin && (
          <button
            className="archive-new-ficha"
            type="button"
            onClick={() => router.push("/admin/discucharlas?proxima=1")}
          >
            + Crear
          </button>
        )}
      </div>

      <div className="archive-list-editorial" id="archiveList">
        {visibles.map((f, i) => (
          <Fragment key={f.id}>
            {/* La lista baja por años: cuando cambia, se anuncia. */}
            {f.anio !== (i === 0 ? null : visibles[i - 1].anio) && (
              <div className="archive-year">
                <span>{f.anio ?? "Sin fecha"}</span>
              </div>
            )}
          <article
            className={`archive-item archive-item-editorial${f.estado === "upcoming" ? " archive-featured" : ""}`}
            data-status={f.estado}
            role="button"
            tabIndex={0}
            onClick={() => router.push(`/discucharla/${f.id}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                router.push(`/discucharla/${f.id}`);
              }
            }}
          >
            {f.portada ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="archive-cover archive-cover-art" src={f.portada} alt={`Portada de ${f.titulo}`} />
            ) : (
              <span className="archive-cover archive-cover-initial cover-upcoming">d</span>
            )}
            <div className="archive-item-copy">
              <span className="status">{ETIQUETA[f.estado]}</span>
              <h3>{f.titulo}</h3>
              <p>{f.meta}</p>
            </div>
            <b className="archive-arrow">›</b>
          </article>
          </Fragment>
        ))}
      </div>

      <div
        className="prototype-empty-state"
        id="archiveEmptyState"
        style={{ display: visibles.length === 0 ? "block" : "none" }}
      >
        <span className="empty-mark">◦</span>
        <b>Todavía no hay Discucharlas guardadas</b>
        <p>Cuando se cree o cierre una sesión, podrás encontrarla aquí.</p>
      </div>
    </section>
  );
}
