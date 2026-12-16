"use client";

import { useRouter } from "next/navigation";

export type RondaCerrada = {
  id: string;
  titulo: string;
  cerrada: string;
  ganador: string;
  tieneGanador: boolean;
};

/** Pantalla "Historial de votaciones" del prototipo v2. */
export function PantallaHistorialVotaciones({
  rondas,
  esAdmin,
}: {
  rondas: RondaCerrada[];
  esAdmin: boolean;
}) {
  const router = useRouter();

  return (
    <section id="club-history" className="page active">
      <button className="club-back" id="clubHistoryBack" onClick={() => router.push("/propuestas")}>
        ‹ Volver a propuestas
      </button>

      <div className="club-head">
        <h1>Historial de votaciones</h1>
        <p>Consulta las votaciones cerradas y el episodio elegido.</p>
      </div>

      <div id="clubHistoryList">
        {rondas.length === 0 ? (
          <div className="club-panel">Todavía no hay votaciones cerradas.</div>
        ) : (
          rondas.map((r) => (
            <article key={r.id} className="club-panel">
              <span className="club-kicker">VOTACIÓN CERRADA · {r.cerrada}</span>
              <h2>{r.titulo}</h2>
              <p>
                <b>Episodio elegido:</b> {r.ganador}
              </p>
              <div className="club-history-actions">
                <button
                  className="club-button"
                  onClick={() => router.push(`/propuestas/votar?ronda=${encodeURIComponent(r.id)}`)}
                >
                  Ver resultados →
                </button>
                {/* Crear la ficha del ganador también se puede desde aquí, sin
                    pasar por el desplegable de la votación. */}
                {esAdmin && r.tieneGanador && (
                  <button
                    className="club-button coral"
                    onClick={() => router.push("/admin/discucharlas")}
                  >
                    Crear ficha del podcast ganador
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
