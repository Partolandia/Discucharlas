import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { fechaCorta, hora } from "@/lib/fechas";
import { ESTADOS_SESION, type EstadoSesion } from "@/lib/dominio";
import { IMAGENES } from "@/lib/prototipo";
import { Backline } from "@/components/prototipo/Backline";
import { BotonAccion } from "@/components/admin/BotonAccion";
import {
  activarDiscucharla,
  cambiarEstadoDiscucharla,
  eliminarDiscucharla,
} from "@/app/(admin)/admin/acciones";

export const metadata = { title: "Ver fichas" };

/**
 * Todas las fichas del club en un solo lugar. Vivía dentro de "Crear ficha",
 * donde no pintaba nada: consultar no es crear.
 */
export default async function AdminFichas() {
  const supabase = await crearClienteServidor();
  const { data: sesiones } = await supabase
    .from("sessions")
    .select("*")
    .order("date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return (
    <section className="page active" id="fichas-admin" data-admin-page="true">
      <Backline a="/admin" texto="Volver a Administración" />

      <header className="editorial-head calendar-head admin-editorial-head header-with-admin-art">
        <div className="editorial-head-copy">
          <div className="eyebrow">ADMINISTRACIÓN</div>
          <h1 className="page-title">Ver fichas</h1>
          <p>Todas las Discucharlas y sus asistencias.</p>
        </div>
        <div className="editorial-head-admin-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGENES.adminHistorial} alt="Fichas" />
        </div>
      </header>

      <div>
        {sesiones && sesiones.length > 0 ? (
          sesiones.map((s) => {
            const identidad = ESTADOS_SESION[s.status as EstadoSesion];
            return (
              <div key={s.id} className="member-admin-row">
                <div>
                  <small style={{ color: identidad.color }}>
                    {identidad.texto} · {s.human_id}
                  </small>
                  <b>{s.episode_title}</b>
                  <small>
                    {[s.podcast_name, s.date && fechaCorta(s.date), hora(s.start_time), s.place]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </div>
                <div className="member-admin-actions">
                  {s.status !== "upcoming" && s.status !== "past" && (
                    <BotonAccion
                      accion={activarDiscucharla}
                      campos={{ sesion: s.id }}
                      tono="principal"
                    >
                      Activar como próxima
                    </BotonAccion>
                  )}

                  {s.status === "upcoming" && (
                    <>
                      <BotonAccion
                        accion={cambiarEstadoDiscucharla}
                        campos={{ sesion: s.id, estado: "past" }}
                      >
                        Marcar realizada
                      </BotonAccion>
                      <BotonAccion
                        accion={cambiarEstadoDiscucharla}
                        campos={{ sesion: s.id, estado: "cancelled" }}
                        tono="delicado"
                        confirmacion="Se cancela la discucharla. Su ficha se conserva, pero deja de pedir asistencia y aportes."
                      >
                        Cancelar
                      </BotonAccion>
                    </>
                  )}

                  {s.status === "cancelled" && (
                    <BotonAccion
                      accion={eliminarDiscucharla}
                      campos={{ sesion: s.id }}
                      tono="delicado"
                      confirmacion="¿Estás segura? Se borra la ficha para siempre, con sus confirmaciones, aportes, comentarios y fotos."
                    >
                      Eliminar
                    </BotonAccion>
                  )}

                  {(s.status === "past" || s.status === "upcoming") && (
                    <Link className="mini-btn" href={`/admin/discucharlas/${s.id}`}>
                      Asistencia y aportes
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p className="club-muted">Todavía no hay ninguna. Crea la primera en “Crear ficha”.</p>
        )}
      </div>
    </section>
  );
}
