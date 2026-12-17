"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FormularioAccion } from "@/components/admin/FormularioAccion";
import { Campo } from "@/components/ui/Campo";
import { Aviso } from "@/components/ui/Aviso";
import { masVotadas } from "@/lib/votaciones";
import {
  abrirVotacion,
  guardarVotacion,
  cerrarRonda,
  reabrirRonda,
  fijarGanadora,
} from "@/app/(admin)/admin/acciones";
import type { Resultado } from "@/app/(admin)/admin/acciones";

export type PropuestaDelBanco = {
  id: string;
  titulo: string;
  podcast: string | null;
};

/** Cada botón del panel abre su herramienta; ninguna se ve hasta pedirla. */
type Herramienta = "cerrar" | "modificar" | "crear" | "reabrir" | null;

/**
 * `#clubAdminTools` del prototipo v2: todo lo que administración puede hacer
 * con la votación, guardado en un desplegable para que no coma pantalla.
 *
 * La UI se adapta al estado de la ronda, pero quien autoriza sigue siendo la
 * base: cada acción vuelve a comprobar la sesión y el rol.
 */
export function HerramientasVotacion({
  ronda,
  banco,
  candidatas,
  votos,
  titulos,
  hayGanador,
}: {
  ronda: { id: string; estado: string; titulo: string | null } | null;
  banco: PropuestaDelBanco[];
  candidatas: string[];
  votos: Map<string | null, number>;
  titulos: Map<string, string>;
  /** Hay una votación cerrada con episodio elegido para convertir en ficha. */
  hayGanador: boolean;
}) {
  const abierta = ronda?.estado === "open";
  const borrador = ronda?.estado === "draft";
  const cerrada = ronda?.estado === "closed";
  const tituloRonda = ronda?.titulo ?? null;
  const elegidas = new Set(candidatas);
  const { lideres } = masVotadas(votos);
  const hayEmpate = lideres.length > 1;
  const nombre = (id: string) => titulos.get(id) ?? "Propuesta";

  const [herramienta, setHerramienta] = useState<Herramienta>(null);
  const puedeCrear = !abierta && !borrador;

  const abrir = (cual: Exclude<Herramienta, null>) =>
    setHerramienta((previa) => (previa === cual ? null : cual));

  return (
    <details className="club-admin-tools" id="clubAdminTools">
      <summary>Administrar votación</summary>

      <div className="vote-admin-buttons">
        <button
          className={`vote-admin-button${herramienta === "crear" ? " activo" : ""}`}
          disabled={!puedeCrear}
          onClick={() => abrir("crear")}
          type="button"
        >
          Crear votación
        </button>
        <button
          className={`vote-admin-button${herramienta === "modificar" ? " activo" : ""}`}
          disabled={!abierta && !borrador && !cerrada}
          onClick={() => abrir("modificar")}
          type="button"
        >
          Modificar votación actual
        </button>
        <button
          className={`vote-admin-button${herramienta === "cerrar" ? " activo" : ""}`}
          disabled={!abierta}
          onClick={() => abrir("cerrar")}
          type="button"
        >
          Cerrar votación
        </button>
        <button
          className={`vote-admin-button${herramienta === "reabrir" ? " activo" : ""}`}
          disabled={!cerrada}
          onClick={() => abrir("reabrir")}
          type="button"
        >
          Reabrir votación
        </button>
        {hayGanador ? (
          <Link className="vote-admin-button" href="/admin/discucharlas">
            Crear ficha de podcast ganador
          </Link>
        ) : (
          <button className="vote-admin-button" disabled type="button">
            Crear ficha de podcast ganador
          </button>
        )}
      </div>

      {herramienta === "cerrar" && abierta && ronda && (
        <div className="club-panel" id="clubRoundClose" data-admin-only="panel">
          <h3>Cerrar la votación</h3>
          {hayEmpate ? (
            <p className="club-message">
              Hay empate entre {lideres.map(nombre).join(" y ")}. Elige cuál gana para poder
              cerrar.
            </p>
          ) : (
            <p className="club-muted">
              Si dejas la selección en blanco gana la más votada. Si eliges una distinta, queda
              registrada como decisión de administración y sugerimos poner la razón de por qué se
              eligió una distinta.
            </p>
          )}
          <FormularioAccion
            accion={cerrarRonda}
            clase="club-button"
            id="clubCloseRound"
            etiquetaEnvio="Cerrar votación"
          >
            <input type="hidden" name="ronda" value={ronda.id} />
            <label className="club-label" htmlFor="ganadora">
              SELECCIÓN FINAL
            </label>
            <select className="form-input" defaultValue="" id="ganadora" name="ganadora">
              <option value="">La más votada</option>
              {candidatas.map((id) => (
                <option key={id} value={id}>
                  {nombre(id)}
                </option>
              ))}
            </select>
            <Campo etiqueta="Nota" name="nota" maxLength={500} />
          </FormularioAccion>
        </div>
      )}

      {herramienta === "modificar" && (abierta || borrador) && (
        <div className="club-panel" id="clubRoundBuilder" data-admin-only="panel">
          <h3 id="clubBuilderTitle">Modificar votación actual</h3>
          {abierta && (
            <p className="club-edit-warning" id="clubEditWarning">
              Los episodios conservan sus votos y textos. Si retiras un episodio se eliminarán los
              votos acumulados en la votación.
            </p>
          )}
          <ConstructorDeVotacion
            accion={abierta ? guardarVotacion : abrirVotacion}
            banco={banco}
            elegidas={elegidas}
            ronda={ronda}
            tituloRonda={tituloRonda}
            conReinicio={abierta}
            etiqueta={abierta ? "Guardar y mantener votos" : "Abrir votación"}
          />
        </div>
      )}

      {herramienta === "crear" && puedeCrear && (
        <div className="club-panel" id="clubRoundNew" data-admin-only="panel">
          <h3>Crear nueva votación</h3>
          <ConstructorDeVotacion
            accion={abrirVotacion}
            banco={banco}
            elegidas={new Set(banco.map((p) => p.id))}
            ronda={null}
            tituloRonda={null}
            conReinicio={false}
            etiqueta="Abrir votación"
          />
          <p className="club-muted">
            Hacen falta al menos dos episodios. Al abrirla, el club recibe aviso.
          </p>
        </div>
      )}

      {/* Cerrada la ronda, "modificar" es cambiar quién ganó. */}
      {herramienta === "modificar" && cerrada && ronda && (
        <div className="club-panel" id="clubWinnerAdmin" data-admin-only="panel">
          <FormularioAccion
            accion={fijarGanadora}
            clase="club-button secondary"
            id="clubSaveWinner"
            etiquetaEnvio="Guardar selección final"
          >
            <input type="hidden" name="ronda" value={ronda.id} />
            <label className="club-label" htmlFor="clubWinnerSelect">
              MODIFICAR RESULTADO · CONSERVA LOS VOTOS
            </label>
            <select className="form-input" defaultValue="" id="clubWinnerSelect" name="ganadora">
              <option disabled value="">
                Elige el episodio
              </option>
              {candidatas.map((id) => (
                <option key={id} value={id}>
                  {nombre(id)}
                </option>
              ))}
            </select>
            <Campo etiqueta="Nota" name="nota" maxLength={500} />
          </FormularioAccion>
        </div>
      )}

      {/* Reabrir no pide nada más que decidirse. */}
      {herramienta === "reabrir" && cerrada && ronda && (
        <div className="club-panel" id="clubReopenPanel" data-admin-only="panel">
          <ConfirmarReapertura cerrar={() => setHerramienta(null)} ronda={ronda.id} />
        </div>
      )}

      <p className="club-muted">
        Las fichas de propuestas de podcast no ganadoras se conservan en el banco de propuestas
        para poderlas integrar en una votación futura. Las fichas ganadoras se convierten en ficha
        de próxima Discucharla.
      </p>
    </details>
  );
}

/** Reabrir una ronda cerrada: la pregunta y las dos salidas, nada más. */
function ConfirmarReapertura({ ronda, cerrar }: { ronda: string; cerrar: () => void }) {
  const [estado, ejecutar, pendiente] = useActionState<Resultado, FormData>(reabrirRonda, {});

  return (
    <form action={ejecutar}>
      <input name="ronda" type="hidden" value={ronda} />
      <p className="club-muted">
        Se reabre la votación con los votos que ya tenía y se borra el episodio elegido.
        ¿Seguimos?
      </p>
      {estado.error && <Aviso>{estado.error}</Aviso>}
      <div className="vote-builder-actions">
        <button className="club-button" disabled={pendiente} type="submit">
          {pendiente ? "Un momento…" : "Sí, hazlo"}
        </button>
        <button className="club-button secondary" onClick={cerrar} type="button">
          Mejor no
        </button>
      </div>
    </form>
  );
}

/**
 * Título y episodios de una votación. Guardar manteniendo los votos y guardar
 * reiniciándolos es el mismo formulario: lo distingue el botón que se usó.
 */
function ConstructorDeVotacion({
  accion,
  banco,
  elegidas,
  ronda,
  tituloRonda,
  conReinicio,
  etiqueta,
}: {
  accion: (previo: Resultado, datos: FormData) => Promise<Resultado>;
  banco: PropuestaDelBanco[];
  elegidas: Set<string>;
  ronda: { id: string } | null;
  tituloRonda: string | null;
  conReinicio: boolean;
  etiqueta: string;
}) {
  const [estado, ejecutar, pendiente] = useActionState<Resultado, FormData>(accion, {});

  return (
    <form action={ejecutar} className="admin-flow">
      {ronda && <input type="hidden" name="ronda" value={ronda.id} />}

      <div className="vote-builder-field">
        <label className="club-label" htmlFor="clubRoundName">
          TÍTULO · OPCIONAL
        </label>
        <input
          className="form-input"
          defaultValue={tituloRonda ?? ""}
          id="clubRoundName"
          maxLength={200}
          name="titulo"
          placeholder="¿Qué escuchamos después?"
        />
      </div>

      <p className="vote-builder-question">Elige los episodios participantes</p>
      <div id="clubRoundChoices">
        {banco.length > 0 ? (
          banco.map((p) => (
            <label className="club-option" key={p.id}>
              <input
                defaultChecked={elegidas.has(p.id)}
                name="propuestas"
                type="checkbox"
                value={p.id}
              />
              <span>{p.titulo}</span>
            </label>
          ))
        ) : (
          <p>Primero agrega una propuesta.</p>
        )}
      </div>

      {estado.error && <Aviso>{estado.error}</Aviso>}
      {estado.exito && <Aviso tono="exito">{estado.exito}</Aviso>}

      <div className="vote-builder-actions">
        <button className="club-button" disabled={pendiente} type="submit">
          {pendiente ? "Guardando…" : etiqueta}
        </button>
        {conReinicio && (
          <button
            className="club-button secondary"
            disabled={pendiente}
            name="modo"
            type="submit"
            value="reiniciar"
          >
            Guardar y reiniciar votación
          </button>
        )}
      </div>
      {conReinicio && (
        <p className="club-muted">Una vez reiniciada, los votos no se pueden recuperar.</p>
      )}
    </form>
  );
}
