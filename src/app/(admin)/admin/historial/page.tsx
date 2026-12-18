import Link from "next/link";
import { exigirAdministradora } from "@/lib/sesion";
import { renglonesDelHistorial, propuestasDelHistorial } from "@/lib/exportar";
import {
  ESTADOS_EXPORTABLES,
  leerEstados,
  type EstadoExportable,
} from "@/lib/exportar-libro";
import { ESTADOS_SESION } from "@/lib/dominio";
import { Backline } from "@/components/prototipo/Backline";
import { CargarHistorial } from "@/components/admin/CargarHistorial";

export const metadata = { title: "Historial" };

/** Alterna un estado conservando los demás, para los chips de filtro. */
function rutaCon(estados: EstadoExportable[], estado: EstadoExportable, propuestas: boolean) {
  const siguiente = estados.includes(estado)
    ? estados.filter((e) => e !== estado)
    : [...estados, estado];
  const orden = ESTADOS_EXPORTABLES.filter((e) => siguiente.includes(e));
  const lista = orden.length ? orden : ["past"];
  return `/admin/historial?estados=${lista.join(",")}${propuestas ? "&propuestas=1" : ""}`;
}

export default async function Historial({
  searchParams,
}: {
  searchParams: Promise<{ estados?: string; propuestas?: string }>;
}) {
  await exigirAdministradora();
  const { estados: pedido, propuestas: pedidoPropuestas } = await searchParams;
  const estados = leerEstados(pedido ?? null);
  const conPropuestas = pedidoPropuestas === "1";
  const [renglones, propuestas] = await Promise.all([
    renglonesDelHistorial(estados),
    conPropuestas ? propuestasDelHistorial() : Promise.resolve([]),
  ]);

  return (
    <section className="page admin-history-page active" id="exportar-historial" data-admin-page="true">
      <Backline a="/admin" texto="Volver a Administración" />

      <header className="editorial-head admin-history-head">
        <div className="eyebrow">ADMINISTRACIÓN</div>
        <h1 className="page-title">Historial de Discucharlas</h1>
        <p>
          Filtra por estatus, revisa la vista previa compacta y descarga exactamente ese registro en
          Excel.
        </p>
      </header>

      <section className="content-card admin-history-summary">
        <div>
          <span className="mini-kicker">REGISTRO DEL CLUB</span>
          <h2>
            {renglones.length}{" "}
            {renglones.length === 1 ? "Discucharla seleccionada" : "Discucharlas seleccionadas"}
          </h2>
          <p>
            Lo que ves aquí abajo es exactamente lo que se descarga. Un dato que nunca se registró
            va en blanco.
          </p>
        </div>

        <div className="admin-history-filter-group">
          <span className="admin-history-filter-label">Incluir en el Excel · Discucharlas</span>
          <div className="admin-history-filter-chips">
            {ESTADOS_EXPORTABLES.map((e) => {
              const activo = estados.includes(e);
              return (
                <Link
                  key={e}
                  className="admin-history-chip"
                  href={rutaCon(estados, e, conPropuestas)}
                  // Cada chip apunta a esta misma pantalla con otro filtro, y
                  // armar la vista previa cuesta varias consultas. Precargar
                  // las cuatro combinaciones que nadie va a tocar deja peticiones
                  // colgando que estorban a la navegación de verdad.
                  prefetch={false}
                  aria-pressed={activo}
                  data-activo={activo ? "si" : undefined}
                >
                  <input type="checkbox" checked={activo} readOnly tabIndex={-1} />
                  <span>{ESTADOS_SESION[e].texto}</span>
                </Link>
              );
            })}
          </div>

          <span className="admin-history-filter-label">Podcast propuestos</span>
          <div className="admin-history-filter-chips">
            <Link
              className="admin-history-chip"
              href={`/admin/historial?estados=${estados.join(",")}${conPropuestas ? "" : "&propuestas=1"}`}
              prefetch={false}
              aria-pressed={conPropuestas}
              data-activo={conPropuestas ? "si" : undefined}
            >
              <input type="checkbox" checked={conPropuestas} readOnly tabIndex={-1} />
              <span>
                Banco de propuestas{conPropuestas ? ` · ${propuestas.length}` : ""}
              </span>
            </Link>
          </div>
        </div>

        {/* Se descarga aunque el registro esté vacío: el archivo también es el
            formato que hay que llenar para cargarlo. */}
        <a
          className="new admin-history-download"
          href={`/admin/historial/descargar?estados=${estados.join(",")}${conPropuestas ? "&propuestas=1" : ""}`}
        >
          ↓ Descargar Excel
        </a>

        <CargarHistorial />

        <small className="admin-history-privacy">
          Las notas privadas de integrantes no forman parte de esta exportación.
        </small>
      </section>

      <div className="admin-history-list">
        {renglones.length === 0 ? (
          <div className="admin-history-empty">Ninguna discucharla con esos estados.</div>
        ) : (
          renglones.map((r) => (
            /* La tarjeta es la puerta a la ficha: ahí está el detalle que
               aquí se resume. */
            <Link
              key={r.id}
              className="admin-history-card admin-history-compact-card"
              href={`/discucharla/${r.uuid}`}
            >
              <div className="admin-history-card-head admin-history-compact-head">
                <h3>{r.episodio || "Sin título"}</h3>
                <span className="admin-history-status">{r.estado}</span>
              </div>
              <p className="admin-history-podcast">{[r.id, r.podcast].filter(Boolean).join(" · ")}</p>

              <p className="admin-history-cuando">
                <b>FECHA Y HORA</b>
                <span>
                  {[r.fecha || "Sin fecha", [r.inicio, r.fin].filter(Boolean).join("–")]
                    .filter(Boolean)
                    .join(" · ")}
                  {r.lugar && ` · ${r.lugar}`}
                </span>
              </p>

              <div className="admin-history-cifras">
                <div>
                  <b>ASISTENCIA REAL</b>
                  <strong>{r.numeroAsistentes === "" ? "—" : r.numeroAsistentes}</strong>
                </div>
                <div>
                  <b>CALIFICACIÓN</b>
                  <strong>{r.calificacion === "" ? "—" : r.calificacion}</strong>
                </div>
                <div>
                  <b>COMENTARIOS</b>
                  <strong>{r.comentarios === "" ? "—" : r.comentarios}</strong>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
