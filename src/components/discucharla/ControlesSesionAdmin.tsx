"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  actualizarFichaDiscucharla,
  cambiarPortadaDiscucharla,
  restaurarPortadaDiscucharla,
  type Resultado,
} from "@/app/(admin)/admin/acciones";
import { guardarResumen } from "@/app/(integrante)/discucharla/acciones";

type Datos = {
  id: string;
  titulo: string;
  podcast: string | null;
  url: string | null;
  fecha: string | null;
  inicio: string | null;
  fin: string | null;
  lugar: string | null;
  estado: "draft" | "upcoming" | "past" | "cancelled";
  portada: string | null;
  resumen: string | null;
  /** Hay una versión anterior de la portada a la que volver. */
  puedeRestaurarPortada: boolean;
};

/**
 * Todo lo que solo puede tocar administración dentro de la ficha, en un único
 * desplegable. Antes eran tres paneles sueltos entre el contenido del club y
 * ocupaban media pantalla incluso sin usarse.
 *
 * Esta rama del árbol solo se monta si la página ya verificó el permiso; las
 * acciones del servidor vuelven a comprobarlo antes de escribir.
 */
export function ControlesSesionAdmin({ sesion }: { sesion: Datos }) {
  const archivo = useRef<HTMLInputElement>(null);
  const formaPortada = useRef<HTMLFormElement>(null);
  const recorte = useRef<HTMLInputElement>(null);
  const formaEstado = useRef<HTMLFormElement>(null);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [editandoResumen, setEditandoResumen] = useState(false);
  const [ajuste, setAjuste] = useState<"ficha" | "miniatura" | null>(null);
  const [resultadoPortada, cambiarPortada, subiendo] = useActionState<Resultado, FormData>(
    cambiarPortadaDiscucharla,
    {},
  );
  const [resultadoRestaurar, restaurarPortada, restaurando] = useActionState<Resultado, FormData>(
    restaurarPortadaDiscucharla,
    {},
  );
  const [resultadoEstado, guardarEstado, cambiandoEstado] = useActionState<Resultado, FormData>(
    actualizarFichaDiscucharla,
    {},
  );
  const [resultadoDatos, guardarDatos, guardandoDatos] = useActionState<Resultado, FormData>(
    actualizarFichaDiscucharla,
    {},
  );
  const [resultadoResumen, guardarTextoResumen, guardandoResumen] = useActionState<
    Resultado,
    FormData
  >(async (previo, datos) => {
    const hecho = await guardarResumen(previo, datos);
    if (hecho.exito) setEditandoResumen(false);
    return hecho;
  }, {});

  const ocultos = (estado: Datos["estado"]) => (
    <>
      <input name="sesion" type="hidden" value={sesion.id} />
      <input name="episodio" type="hidden" value={sesion.titulo} />
      <input name="podcast" type="hidden" value={sesion.podcast ?? ""} />
      <input name="url" type="hidden" value={sesion.url ?? ""} />
      <input name="fecha" type="hidden" value={sesion.fecha ?? ""} />
      <input name="inicio" type="hidden" value={sesion.inicio ?? ""} />
      <input name="fin" type="hidden" value={sesion.fin ?? ""} />
      <input name="lugar" type="hidden" value={sesion.lugar ?? ""} />
      <input name="estado" type="hidden" value={estado} />
    </>
  );

  const avisoPortada =
    resultadoPortada.error ??
    resultadoPortada.exito ??
    resultadoRestaurar.error ??
    resultadoRestaurar.exito;

  return (
    <>
      <details className="session-admin-tools" id="sessionAdminTools">
        <summary>Administrar contenido</summary>

        <p className="session-admin-intro">
          Esta sección solo es visible por un administrador.
        </p>

        <section className="session-admin-group">
          <span className="mini-kicker">PORTADA DE LA SESIÓN</span>
          <div className="session-admin-buttons">
            <form action={cambiarPortada} ref={formaPortada}>
              <input name="sesion" type="hidden" value={sesion.id} />
              {/* El recorte reusa esta acción, pero no cambia la imagen base. */}
              <input name="recorte" ref={recorte} type="hidden" value="" />
              <input
                accept="image/jpeg,image/png,image/webp,image/avif"
                hidden
                id="sessionCoverEditInput"
                name="portada"
                ref={archivo}
                type="file"
                onChange={() => {
                  if (recorte.current) recorte.current.value = "";
                  formaPortada.current?.requestSubmit();
                }}
              />
              <label className="session-admin-button" htmlFor="sessionCoverEditInput">
                {subiendo ? "Cambiando…" : "Cambiar imagen"}
              </label>
            </form>
            <button
              className="session-admin-button"
              disabled={!sesion.portada}
              type="button"
              onClick={() => setAjuste("ficha")}
            >
              Ajustar imagen principal
            </button>
            <button
              className="session-admin-button"
              disabled={!sesion.portada}
              type="button"
              onClick={() => setAjuste("miniatura")}
            >
              Ajustar miniatura
            </button>
            <form action={restaurarPortada}>
              <input name="sesion" type="hidden" value={sesion.id} />
              <button
                className="session-admin-button secundario"
                disabled={!sesion.puedeRestaurarPortada || restaurando}
                type="submit"
              >
                {restaurando ? "Restableciendo…" : "Restablecer"}
              </button>
            </form>
          </div>
          {avisoPortada && (
            <p className="session-admin-message" role="status">
              {avisoPortada}
            </p>
          )}
        </section>

        <form
          action={guardarEstado}
          className="session-admin-group session-admin-row"
          ref={formaEstado}
        >
          {ocultos(sesion.estado)}
          <span className="mini-kicker">ESTADO DE LA SESIÓN</span>
          <select
            className="form-input"
            defaultValue={sesion.estado}
            name="estadoVisible"
            disabled={cambiandoEstado}
            onChange={(event) => {
              const hidden = formaEstado.current?.querySelector<HTMLInputElement>(
                'input[name="estado"]',
              );
              if (hidden) hidden.value = event.target.value;
              formaEstado.current?.requestSubmit();
            }}
          >
            <option value="draft">Borrador</option>
            <option value="upcoming">Próxima</option>
            <option value="past">Realizada</option>
            <option value="cancelled">Cancelada</option>
          </select>
          {(resultadoEstado.error ?? resultadoEstado.exito) && (
            <p className="session-admin-message" role="status">
              {resultadoEstado.error ?? resultadoEstado.exito}
            </p>
          )}
        </form>

        <section className="session-admin-group session-admin-row">
          <span className="mini-kicker">DATOS DE LA SESIÓN</span>
          <button
            aria-pressed={editorAbierto}
            className={`session-admin-button${editorAbierto ? " activo" : ""}`}
            type="button"
            onClick={() => setEditorAbierto((abierto) => !abierto)}
          >
            Editar datos
          </button>

          {editorAbierto && (
            <form action={guardarDatos} className="session-details-editor">
              <input name="sesion" type="hidden" value={sesion.id} />
              <input name="estado" type="hidden" value={sesion.estado} />
              <div className="session-details-grid">
                <label>
                  TÍTULO
                  <input defaultValue={sesion.titulo} name="episodio" required />
                </label>
                <label>
                  PODCAST
                  <input defaultValue={sesion.podcast ?? ""} name="podcast" />
                </label>
                <label>
                  ENLACE
                  <input defaultValue={sesion.url ?? ""} name="url" type="url" />
                </label>
                <label>
                  FECHA
                  <input defaultValue={sesion.fecha ?? ""} name="fecha" type="date" />
                </label>
                <label>
                  INICIO
                  <input defaultValue={sesion.inicio ?? ""} name="inicio" type="time" />
                </label>
                <label>
                  FIN
                  <input defaultValue={sesion.fin ?? ""} name="fin" type="time" />
                </label>
                <label>
                  LUGAR
                  <input defaultValue={sesion.lugar ?? ""} name="lugar" />
                </label>
              </div>
              <div className="session-admin-buttons">
                <button className="session-admin-button" disabled={guardandoDatos} type="submit">
                  {guardandoDatos ? "Guardando…" : "Guardar cambios"}
                </button>
                <button
                  className="session-admin-button secundario"
                  type="button"
                  onClick={() => setEditorAbierto(false)}
                >
                  Cancelar
                </button>
              </div>
              {(resultadoDatos.error ?? resultadoDatos.exito) && (
                <p className="session-admin-message" role="status">
                  {resultadoDatos.error ?? resultadoDatos.exito}
                </p>
              )}
            </form>
          )}
        </section>

        <section className="session-admin-group">
          <span className="mini-kicker">RESUMEN</span>
          {editandoResumen ? (
            <form action={guardarTextoResumen}>
              <input name="sesion" type="hidden" value={sesion.id} />
              <textarea
                className="session-admin-summary-input"
                defaultValue={sesion.resumen ?? ""}
                maxLength={5000}
                name="texto"
                placeholder="¿De qué trata este episodio?"
                rows={5}
              />
              <div className="session-admin-buttons">
                <button className="session-admin-button" disabled={guardandoResumen} type="submit">
                  {guardandoResumen ? "Guardando…" : "Guardar"}
                </button>
                <button
                  className="session-admin-button secundario"
                  type="button"
                  onClick={() => setEditandoResumen(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <button
              className="session-admin-summary"
              type="button"
              onClick={() => setEditandoResumen(true)}
            >
              {sesion.resumen ?? "Todavía no hay resumen. Toca aquí para escribirlo."}
            </button>
          )}
          {(resultadoResumen.error ?? resultadoResumen.exito) && (
            <p className="session-admin-message" role="status">
              {resultadoResumen.error ?? resultadoResumen.exito}
            </p>
          )}
        </section>
      </details>

      {ajuste && sesion.portada && (
        <EditorDeEncuadre
          modo={ajuste}
          portada={sesion.portada}
          onCancelar={() => setAjuste(null)}
          onGuardar={async (archivoRecortado) => {
            if (!archivo.current) return;
            const archivos = new DataTransfer();
            archivos.items.add(archivoRecortado);
            archivo.current.files = archivos.files;
            if (recorte.current) recorte.current.value = "1";
            formaPortada.current?.requestSubmit();
            setAjuste(null);
          }}
        />
      )}
    </>
  );
}

/**
 * Equivalente a los diálogos `detailCropBackdrop` y `thumbCropBackdrop` del
 * prototipo. El recorte se hace en el navegador para que se vea el resultado
 * antes de guardar; al confirmar se manda como una nueva portada al servidor.
 */
function EditorDeEncuadre({
  modo,
  portada,
  onCancelar,
  onGuardar,
}: {
  modo: "ficha" | "miniatura";
  portada: string;
  onCancelar: () => void;
  onGuardar: (archivo: File) => Promise<void>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const imagen = useRef<HTMLImageElement | null>(null);
  const arrastre = useRef<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [foco, setFoco] = useState({ x: 0.5, y: 0.5 });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const ancho = modo === "ficha" ? 220 : 220;
  const alto = modo === "ficha" ? 270 : 220;

  const dibujar = () => {
    const source = imagen.current;
    const destino = canvas.current;
    if (!source || !destino || !source.naturalWidth) return;

    const ratio = destino.width / destino.height;
    const relacion = source.naturalWidth / source.naturalHeight;
    let corteAncho: number;
    let corteAlto: number;
    if (relacion > ratio) {
      corteAlto = source.naturalHeight / zoom;
      corteAncho = corteAlto * ratio;
    } else {
      corteAncho = source.naturalWidth / zoom;
      corteAlto = corteAncho / ratio;
    }

    const maxX = Math.max(0, source.naturalWidth - corteAncho);
    const maxY = Math.max(0, source.naturalHeight - corteAlto);
    const contexto = destino.getContext("2d");
    if (!contexto) return;
    contexto.clearRect(0, 0, destino.width, destino.height);
    contexto.drawImage(
      source,
      maxX * foco.x,
      maxY * foco.y,
      corteAncho,
      corteAlto,
      0,
      0,
      destino.width,
      destino.height,
    );
  };

  useEffect(() => {
    const source = new Image();
    source.crossOrigin = "anonymous";
    source.onload = () => {
      imagen.current = source;
      setCargando(false);
    };
    source.src = portada;
  }, [portada]);

  useEffect(() => {
    if (!cargando) dibujar();
  // `dibujar` consulta refs y el estado actual; redibujar es el efecto esperado
  // al mover, hacer zoom o terminar de cargar la imagen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargando, foco, zoom]);

  function mover(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!arrastre.current) return;
    const rectangulo = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - arrastre.current.x;
    const dy = event.clientY - arrastre.current.y;
    arrastre.current = { x: event.clientX, y: event.clientY };
    setFoco((actual) => ({
      x: Math.max(0, Math.min(1, actual.x - dx / rectangulo.width)),
      y: Math.max(0, Math.min(1, actual.y - dy / rectangulo.height)),
    }));
  }

  async function guardar() {
    const destino = canvas.current;
    if (!destino || guardando) return;
    setGuardando(true);
    try {
      const blob = await new Promise<Blob | null>((resolver) => destino.toBlob(resolver, "image/jpeg", 0.9));
      if (blob) {
        await onGuardar(
          new File([blob], `portada-${modo}.jpg`, {
            type: "image/jpeg",
          }),
        );
      }
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="thumb-crop-backdrop" role="dialog" aria-modal="true" aria-labelledby="cropTitle">
      <section className="thumb-crop-modal" data-admin-only="panel">
        <span className="mini-kicker">
          {modo === "ficha" ? "IMAGEN PRINCIPAL" : "MINIATURA"}
        </span>
        <h2 id="cropTitle">Ajusta el encuadre</h2>
        <p>
          {modo === "ficha"
            ? "Este ajuste solo cambia cómo se ve la imagen dentro de la ficha de Discucharla."
            : "Este ajuste cambia la miniatura que se ve en Inicio y en el historial."}
        </p>
        <canvas
          aria-label="Vista previa del recorte"
          className="thumb-crop-canvas"
          height={alto}
          ref={canvas}
          width={ancho}
          onPointerDown={(event) => {
            arrastre.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={mover}
          onPointerUp={() => {
            arrastre.current = null;
          }}
        />
        <label className="thumb-crop-zoom">
          ZOOM
          <input
            max={2.5}
            min={1}
            step={0.05}
            type="range"
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </label>
        <div className="session-admin-buttons">
          <button
            className="session-admin-button secundario"
            type="button"
            onClick={() => {
              setFoco({ x: 0.5, y: 0.5 });
              setZoom(1);
            }}
          >
            Centrar
          </button>
          <button className="session-admin-button secundario" type="button" onClick={onCancelar}>
            Cancelar
          </button>
          <button
            className="session-admin-button"
            disabled={cargando || guardando}
            type="button"
            onClick={guardar}
          >
            {guardando ? "Guardando…" : "Guardar encuadre"}
          </button>
        </div>
      </section>
    </div>
  );
}
