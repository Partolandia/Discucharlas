import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { directorioDelClub, nombreDe } from "@/lib/club";
import { exigirIntegrante, esAdministradora } from "@/lib/sesion";
import { fechaLarga, hora12, rangoHorario } from "@/lib/fechas";
import { ESTADOS_SESION, type EstadoSesion } from "@/lib/dominio";
import { Backline } from "@/components/prototipo/Backline";
import { Asistencia } from "@/components/discucharla/Asistencia";
import { Aportes } from "@/components/discucharla/Aportes";
import { NotaPrivada } from "@/components/discucharla/NotaPrivada";
import { ResumenEpisodio } from "@/components/discucharla/ResumenEpisodio";
import { Calificacion, type Promedios } from "@/components/discucharla/Calificacion";
import { FotosDelEvento } from "@/components/discucharla/FotosDelEvento";
import { Asistentes } from "@/components/admin/Asistentes";
import { Comentar } from "@/components/discucharla/Comentar";
import { AgregarEnlace } from "@/components/discucharla/AgregarEnlace";
import { ControlesSesionAdmin } from "@/components/discucharla/ControlesSesionAdmin";
import { portadaDifiereDeBaseline } from "@/lib/portada-sesion";

export default async function Discucharla({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfil = await exigirIntegrante();
  const supabase = await crearClienteServidor();

  const { data: sesion } = await supabase.from("sessions").select("*").eq("id", id).maybeSingle();
  // RLS ya esconde los borradores a quien no administra: si no llegó, no existe
  // para esta persona.
  if (!sesion) notFound();

  const [rsvps, aportes, nota, comentarios, materiales, miCalificacion, stats, asistencia, directorio] =
    await Promise.all([
      supabase.from("session_rsvps").select("user_id, response").eq("session_id", id),
      supabase.from("session_bring_selections").select("user_id, category, detail").eq("session_id", id),
      supabase.from("session_private_notes").select("note").eq("session_id", id).maybeSingle(),
      supabase
        .from("session_comments")
        .select("id, user_id, body, created_at")
        .eq("session_id", id)
        .is("deleted_at", null)
        .order("created_at"),
      supabase.from("session_materials").select("*").eq("session_id", id).order("created_at"),
      supabase.from("session_ratings").select("*").eq("session_id", id).maybeSingle(),
      supabase.from("session_stats").select("*").eq("session_id", id).maybeSingle(),
      supabase.from("session_attendance").select("user_id, present").eq("session_id", id),
      directorioDelClub(),
    ]);

  const { data: fotos } = await supabase
    .from("session_photos")
    .select("id, url, user_id")
    .eq("session_id", id)
    .order("created_at");

  const estado = sesion.status as EstadoSesion;
  const abierta = estado === "upcoming";
  const realizada = estado === "past";
  const identidad = ESTADOS_SESION[estado];
  const esAdmin = esAdministradora(perfil);

  const miRsvp = rsvps.data?.find((r) => r.user_id === perfil.id)?.response ?? null;
  const misAportes = aportes.data?.filter((a) => a.user_id === perfil.id) ?? [];

  // El prototipo muestra en cada opción quién la eligió, no solo el conteo.
  const porRespuesta: Record<string, string[]> = {};
  for (const r of rsvps.data ?? []) {
    (porRespuesta[r.response] ??= []).push(nombreDe(directorio, r.user_id));
  }
  const porCategoria: Record<string, string[]> = {};
  for (const a of aportes.data ?? []) {
    if (a.category === "otro") continue;
    (porCategoria[a.category] ??= []).push(nombreDe(directorio, a.user_id));
  }
  const otros = (aportes.data ?? [])
    .filter((a) => a.category === "otro" && a.detail)
    .map((a) => ({ nombre: nombreDe(directorio, a.user_id), detalle: a.detail as string }));

  const cuando = [
    sesion.date ? capitalizar(fechaLarga(sesion.date)) : null,
    rangoHorario(sesion.start_time, sesion.end_time) || hora12(sesion.start_time),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="page session-page active" id="sesion">
      {/*
       * El regreso va arriba y sobre el fondo normal, como en el Historial, y
       * no dentro de la banda coral: ahí empujaba el título a media pantalla.
       * Se vuelve a Inicio, que es de donde se entra a la próxima Discucharla.
       */}
      <Backline a="/inicio" texto="Volver a Inicio" />

      <header className="session-stage-head">
        <div className="eyebrow">SESIÓN</div>
        <h1>Discucharla</h1>
      </header>

      <article className="session-editorial-hero">
        <div className="session-hero-copy">
          <div className="eyebrow">{identidad.texto.toUpperCase()}</div>
          <h1>{sesion.episode_title}</h1>
          <div className="session-hero-rule" />
          <div className="detail-meta">
            {cuando}
            {sesion.place && (
              <>
                <br />
                {sesion.place}
              </>
            )}
            {sesion.podcast_name && (
              <>
                <br />
                {sesion.podcast_name}
              </>
            )}
          </div>
          {sesion.episode_url && (
            <a
              className="listen-btn"
              href={sesion.episode_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Escuchar episodio　→
            </a>
          )}
        </div>
        <div
          className="detail-photo session-hero-photo"
          style={
            sesion.image_path
              ? {
                  backgroundImage: `url(${sesion.image_path})`,
                  backgroundSize: "cover",
                  backgroundPosition: `${sesion.focus_x}% ${sesion.focus_y}%`,
                }
              : undefined
          }
        />
      </article>

      {esAdmin && (
        <ControlesSesionAdmin
          sesion={{
            id,
            titulo: sesion.episode_title,
            podcast: sesion.podcast_name,
            url: sesion.episode_url,
            fecha: sesion.date,
            inicio: sesion.start_time,
            fin: sesion.end_time,
            lugar: sesion.place,
            estado,
            portada: sesion.image_path,
            resumen: sesion.summary,
            puedeRestaurarPortada: portadaDifiereDeBaseline({
              image_path: sesion.image_path,
              focus_x: sesion.focus_x,
              focus_y: sesion.focus_y,
              image_path_baseline: sesion.image_path_baseline ?? null,
              focus_x_baseline: sesion.focus_x_baseline ?? null,
              focus_y_baseline: sesion.focus_y_baseline ?? null,
            }),
          }}
        />
      )}

      {estado === "cancelled" && (
        <div className="cloud-next-step">
          <b>Esta discucharla se canceló.</b>
          <br />
          Se queda aquí como parte de la historia del club.
        </div>
      )}

      {abierta && (
        <>
          <div className="session-section-label planning-label">
            <span>ANTES DE LA SESIÓN</span>
            <b>Organizamos el encuentro</b>
          </div>

          <Asistencia sesion={id} miRespuesta={miRsvp} quienes={porRespuesta} />

          <Aportes
            sesion={id}
            misCategorias={misAportes.map((a) => a.category)}
            detalleOtro={misAportes.find((a) => a.category === "otro")?.detail ?? null}
            quienes={porCategoria}
            otros={otros}
          />
        </>
      )}

      <div className="session-section-label conversation-label solo-titulo">
        <b>Contenido y conversación</b>
      </div>

      <ResumenEpisodio resumen={sesion.summary} esAdmin={esAdmin} />

      <NotaPrivada sesion={id} nota={nota.data?.note ?? ""} />

      <section className="content-card session-card session-card-media">
        <div className="session-card-head">
          <div>
            <span className="mini-kicker">PARA COMPARTIR</span>
            <h2>Enlaces y materiales</h2>
          </div>
          <p className="session-head-note">
            Links, artículos, posts o cualquier cosa que sume a la conversación. Las fotos van en
            Memorias del evento.
          </p>
        </div>
        {materiales.data && materiales.data.length > 0 ? (
          <ul className="session-material-list">
            {materiales.data.map((m) => (
              <li className={m.type === "image" ? "material-imagen" : undefined} key={m.id}>
                <a href={m.url_or_path} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.type === "image" && <img alt="" src={m.url_or_path} />}
                  {m.title}
                </a>
                <small> · {nombreDe(directorio, m.user_id)}</small>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-gallery">Todavía no hay materiales.</div>
        )}
        <AgregarEnlace sesion={id} />
      </section>

      <section className="content-card session-card session-card-comments">
        <span className="mini-kicker">CONVERSACIÓN ABIERTA</span>
        <h2>Comentarios</h2>
        <p>La conversación puede empezar antes de vernos y seguir después.</p>
        <div className="session-comments-list">
          {comentarios.data && comentarios.data.length > 0 ? (
            comentarios.data.map((c) => (
              <article key={c.id} className="session-comment">
                <b>{nombreDe(directorio, c.user_id)}:</b>
                <p style={{ whiteSpace: "pre-line" }}>{c.body}</p>
              </article>
            ))
          ) : (
            <div className="comment-empty">Todavía no hay comentarios.</div>
          )}
        </div>
        <Comentar sesion={id} />
      </section>

      {/* Se califica desde que la sesión está agendada y después de vivirla. */}
      {(abierta || realizada) && (
        <>
          <div className="session-section-label post-label">
            <span>DESPUÉS DEL ENCUENTRO</span>
            <b>Memoria de la sesión</b>
          </div>

          <Calificacion
            mias={rubrosDe(miCalificacion.data)}
            promedio={stats.data?.average_rating ?? null}
            promedios={{
              topic: stats.data?.topic_rating ?? null,
              content: stats.data?.content_rating ?? null,
              discussion: stats.data?.discussion_rating ?? null,
              experience: stats.data?.experience_rating ?? null,
            }}
            sesion={id}
          />

          <FotosDelEvento
            fotos={(fotos ?? []).map((f) => ({
              id: f.id,
              url: f.url,
              mia: f.user_id === perfil.id,
              autora: nombreDe(directorio, f.user_id),
            }))}
            puedeBorrarTodo={esAdmin}
            sesion={id}
          />
        </>
      )}

      {esAdmin && (abierta || realizada) && (
        <Asistentes
          integrantes={[...directorio.values()]
            .map((i) => ({
              id: i.id,
              nombre: nombreDe(directorio, i.id),
              confirmo: (rsvps.data ?? []).some((r) => r.user_id === i.id && r.response === "yes"),
              vino: (asistencia.data ?? []).some((a) => a.user_id === i.id && a.present),
            }))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))}
          realizada={realizada}
          sesion={id}
        />
      )}
    </section>
  );
}

/** Lo que yo califiqué, con los cuatro rubros siempre presentes. */
function rubrosDe(fila: {
  topic: number | null;
  content: number | null;
  discussion: number | null;
  experience: number | null;
} | null): Promedios {
  return {
    topic: fila?.topic ?? null,
    content: fila?.content ?? null,
    discussion: fila?.discussion ?? null,
    experience: fila?.experience ?? null,
  };
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
