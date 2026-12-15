import { cache } from "react";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { BotonVoto } from "@/components/propuestas/BotonVoto";
import { HerramientasVotacion } from "@/components/propuestas/HerramientasVotacion";
import { resultadoEnPalabras } from "@/lib/votaciones";

/**
 * La ronda que toca mostrar: la que esté en curso y, si no hay ninguna, la
 * última cerrada con su resultado, igual que el prototipo.
 *
 * Vive fuera del componente y envuelta en `cache()` para que Propuestas pueda
 * pedirla en cuanto empieza a renderizar, sin esperar al perfil ni al conteo.
 * Cuando el bloque la necesita ya viene de camino y no se encadena otro viaje.
 */
export const rondaVigente = cache(async function rondaVigente() {
  const supabase = await crearClienteServidor();

  const [{ data: enCurso }, { data: ultima }] = await Promise.all([
    supabase.from("voting_rounds").select("*").in("status", ["draft", "open"]).maybeSingle(),
    supabase
      .from("voting_rounds")
      .select("*")
      .eq("status", "closed")
      .order("closed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return enCurso ?? ultima;
});

/**
 * La ficha de una ronda cerrada se abre desde el historial con su identificador.
 * La consulta conserva la misma forma que `rondaVigente`, pero no sustituye la
 * ronda abierta por otra: el resultado que se eligió en el historial debe ser
 * el que se vea en la boleta.
 */
const rondaPorId = cache(async function rondaPorId(id: string) {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("voting_rounds").select("*").eq("id", id).maybeSingle();
  return data;
});

/**
 * `#clubInlineVote` del prototipo v2: la votación completa vive dentro de la
 * pantalla de Propuestas, no en una ruta aparte. Trae la boleta, el resultado y
 * —para administración— el desplegable con las herramientas de la ronda.
 *
 * `/propuestas/votar` sigue existiendo como vista de pantalla completa, pero la
 * fuente de verdad visual es esta.
 */
export async function BloqueVotacion({
  usuario,
  esAdmin,
  rondaId,
}: {
  usuario: string;
  esAdmin: boolean;
  rondaId?: string;
}) {
  const supabase = await crearClienteServidor();

  const ronda = rondaId ? await rondaPorId(rondaId) : await rondaVigente();
  const abierta = ronda?.status === "open";
  const borrador = ronda?.status === "draft";

  const [candidatas, resultados, misVotos, banco] = await Promise.all([
    // La propuesta viaja con su candidatura: así no hace falta una segunda
    // consulta para traer los episodios por id. Hay que nombrar la llave
    // foránea porque las dos tablas se tocan por más de un lado y si no
    // PostgREST no sabe por cuál entrar.
    ronda
      ? supabase
          .from("voting_candidates")
          .select("proposal_id, podcast_proposals!proposal_id(*)")
          .eq("voting_round_id", ronda.id)
      : Promise.resolve({ data: [] as never[] }),
    ronda
      ? supabase.from("voting_results").select("*").eq("voting_round_id", ronda.id)
      : Promise.resolve({ data: [] as { proposal_id: string | null; vote_count: number | null }[] }),
    ronda
      ? supabase
          .from("votes")
          .select("proposal_id")
          .eq("voting_round_id", ronda.id)
          .eq("user_id", usuario)
      : Promise.resolve({ data: [] as { proposal_id: string }[] }),
    // El banco completo solo hace falta para armar la votación.
    esAdmin
      ? supabase.from("podcast_proposals").select("*").eq("status", "active").order("created_at")
      : Promise.resolve({ data: [] }),
  ]);

  const ids = (candidatas.data ?? []).map((c) => c.proposal_id);
  const opciones = (candidatas.data ?? [])
    .map((c) => c.podcast_proposals)
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const votos = new Map(
    (resultados.data ?? []).map((r) => [r.proposal_id, Number(r.vote_count ?? 0)])
  );
  const mios = new Set((misVotos.data ?? []).map((v) => v.proposal_id));
  const titulos = new Map([
    ...(opciones ?? []).map((p) => [p.id, p.episode_title] as const),
    ...(banco.data ?? []).map((p) => [p.id, p.episode_title] as const),
  ]);
  const elegido =
    ronda?.winning_proposal_id ? titulos.get(ronda.winning_proposal_id) ?? null : null;

  const estado = !ronda
    ? "SIN VOTACIÓN"
    : abierta
      ? "VOTACIÓN ACTIVA"
      : borrador
        ? "EN PREPARACIÓN"
        : "VOTACIÓN CERRADA";

  const descripcion = !ronda
    ? "Mientras tanto, comparte episodios para la próxima selección."
    : abierta
      ? "La elección está abierta. Vota por los episodios que te gustaría escuchar."
      : borrador
        ? "Administración está preparando las opciones de la siguiente votación."
        : "La elección terminó. Consulta los resultados y el episodio elegido.";

  const ayuda = !ronda
    ? "Aún no hay una votación. Puedes explorar o agregar propuestas."
    : abierta
      ? "Puedes votar por más de una y cambiar de opinión mientras siga abierta."
      : borrador
        ? "Las opciones todavía no son definitivas."
        : "Las opciones están bloqueadas porque la votación ya se cerró.";

  return (
    <div id="clubInlineVote">
      <div id="clubVoteDetail">
        <div id="clubBallot">
          <article className="club-voting-hero">
            <span className="club-status" id="clubVotingStatus">
              {estado}
            </span>
            <h2 id="clubVotingHeadline">{ronda?.title ?? "Pronto elegiremos qué escuchar"}</h2>
            <p id="clubVotingDescription">{descripcion}</p>
            {ronda && (
              <a className="club-button" href="#clubVoteOptions" id="clubFeaturedVote">
                Ver votación ↓
              </a>
            )}
            {/* `#clubHeroAdmin` del prototipo. Allí cada botón ejecuta la
                acción; aquí lleva al desplegable que la ejecuta, para no tener
                dos formularios distintos para lo mismo. */}
            {esAdmin && (
              <div className="club-actions" data-admin-only="panel" id="clubHeroAdmin">
                {abierta && (
                  <a className="club-button secondary" href="#clubAdminTools" id="clubHeroClose">
                    Cerrar votación
                  </a>
                )}
                {(abierta || borrador) && (
                  <a className="club-button secondary" href="#clubAdminTools" id="clubHeroEdit">
                    Modificar votación actual
                  </a>
                )}
                {!ronda && (
                  <a className="club-button secondary" href="#clubAdminTools" id="clubHeroNew">
                    Crear nueva votación
                  </a>
                )}
              </div>
            )}
          </article>

          <p className="club-muted" id="clubVoteHelp">
            {ayuda}
          </p>

          <div id="clubVoteOptions">
            {opciones && opciones.length > 0 ? (
              opciones.map((p) => (
                <BotonVoto
                  key={p.id}
                  ronda={ronda!.id}
                  propuesta={p.id}
                  votada={mios.has(p.id)}
                  titulo={p.episode_title}
                  podcast={p.podcast_name}
                  resena={p.description}
                  portada={p.image_path}
                  votos={votos.get(p.id) ?? 0}
                  cerrada={!abierta}
                />
              ))
            ) : (
              <div className="club-panel club-muted">
                {ronda
                  ? "Esta votación todavía no tiene candidaturas."
                  : "Administración todavía no ha abierto una votación."}
              </div>
            )}
          </div>
        </div>

        <div className="club-head club-inline-head">
          <span id="clubRoundState">{estado}</span>
          <h1 id="clubRoundTitle">{ronda?.title ?? "¿Qué escuchamos después?"}</h1>
        </div>

        {ronda && !abierta && !borrador && (
          <div className="club-panel" id="clubWinnerPanel">
            <div className="club-kicker">RESULTADO</div>
            <p id="clubVoteLeaders">{resultadoEnPalabras(votos, titulos)}</p>
            {elegido && <h2 id="clubWinnerTitle">Episodio elegido: {elegido}</h2>}
            {ronda.override_note && <p id="clubWinnerHint">{ronda.override_note}</p>}
          </div>
        )}

        {esAdmin && (
          <HerramientasVotacion
            ronda={ronda ? { id: ronda.id, estado: ronda.status, titulo: ronda.title } : null}
            banco={(banco.data ?? []).map((p) => ({
              id: p.id,
              titulo: p.episode_title,
              podcast: p.podcast_name,
            }))}
            candidatas={ids}
            votos={votos}
            titulos={titulos}
          />
        )}
      </div>
    </div>
  );
}
