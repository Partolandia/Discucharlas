import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { directorioDelClub, nombreDe } from "@/lib/club";
import { textoAporte } from "@/lib/dominio";
import { Backline } from "@/components/prototipo/Backline";
import { Asistentes, type Asistente } from "@/components/admin/Asistentes";

export default async function AsistenciaDeDiscucharla({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await crearClienteServidor();

  const { data: sesion } = await supabase.from("sessions").select("*").eq("id", id).maybeSingle();
  if (!sesion) notFound();

  const [rsvps, aportes, asistencia, directorio] = await Promise.all([
    supabase.from("session_rsvps").select("user_id, response").eq("session_id", id),
    supabase.from("session_bring_selections").select("user_id, category, detail").eq("session_id", id),
    supabase.from("session_attendance").select("user_id, present").eq("session_id", id),
    directorioDelClub(),
  ]);

  const confirmaron = new Set(
    (rsvps.data ?? []).filter((r) => r.response === "yes").map((r) => r.user_id)
  );
  const presentes = new Set(
    (asistencia.data ?? []).filter((a) => a.present).map((a) => a.user_id)
  );

  const integrantes: Asistente[] = [...directorio.values()]
    .map((i) => ({
      id: i.id,
      nombre: nombreDe(directorio, i.id),
      confirmo: confirmaron.has(i.id),
      vino: presentes.has(i.id),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  return (
    <section className="page active" id="asistencia-admin" data-admin-page="true">
      <Backline a="/admin/fichas" texto="Volver a Ver fichas" />

      <header className="editorial-head calendar-head admin-editorial-head">
        <div className="editorial-head-copy">
          <div className="eyebrow">ADMINISTRACIÓN · {sesion.human_id}</div>
          <h1 className="page-title">{sesion.episode_title}</h1>
          {sesion.podcast_name && <p>{sesion.podcast_name}</p>}
        </div>
      </header>

      <Asistentes
        integrantes={integrantes}
        realizada={sesion.status === "past"}
        sesion={id}
      />

      <section className="content-card">
        <h2>Qué lleva cada quien</h2>
        {aportes.data && aportes.data.length > 0 ? (
          <ul className="session-attendees-list">
            {aportes.data.map((a) => (
              <li key={`${a.user_id}-${a.category}`}>
                <b>{nombreDe(directorio, a.user_id)}:</b>{" "}
                {a.category === "otro" && a.detail ? a.detail : textoAporte(a.category)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="club-muted">Todavía nadie ha dicho qué lleva.</p>
        )}
      </section>
    </section>
  );
}
