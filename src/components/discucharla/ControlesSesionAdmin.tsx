"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  actualizarFichaDiscucharla,
  cambiarPortadaDiscucharla,
  quitarPortadaDiscucharla,
  restaurarPortadaDiscucharla,
  type Resultado,
} from "@/app/(admin)/admin/acciones";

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
  /** Hay una versión anterior a la que volver. */
  puedeRestaurarPortada: boolean;
};

const ETIQUETA_ESTADO: Record<Datos["estado"], string> = {
  draft: "Borrador",
  upcoming: "Próxima",
  past: "Realizada",
  cancelled: "Cancelada",
};

/**
 * Controles que el prototipo muestra dentro de la ficha. Solo llegan a esta
 * rama del árbol si la página ya verificó que la cuenta es administradora; las
 * acciones del servidor vuelven a comprobarlo antes de escribir.
 */
export function ControlesSesionAdmin({ sesion }: { sesion: Datos }) {
  const archivo = useRef<HTMLInputElement>(null);
  const formaPortada = useRef<HTMLFormElement>(null);
  const formaEstado = useRef<HTMLFormElement>(null);
  const [editorAbierto, setEditorAbierto] = useState(false);
  const [ajuste, setAjuste] = useState<"ficha" | "miniatura" | null>(null);
  const [resultadoPortada, cambiarPortada, subiendo] = useActionState<Resultado, FormData>(
    cambiarPortadaDiscucharla,
    {},
  );
  const [resultadoQuitar, quitarPortada, quitando] = useActionState<Resultado, FormData>(
    quitarPortadaDiscucharla,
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

  return (
    <>
      <section className="session-cover-admin" data-admin-only="panel" id="sessionCoverAdmin">
        <div className="session-cover-admin-copy">
          <span className="mini-kicker">PORTADA DE LA SESIÓN</span>
          <b>Imagen de la Discucharla</b>
          <small>Solo administración puede modificarla.</small>
        </div>
        <div className="session-cover-admin-actions">
          <form action={cambiarPortada} ref={formaPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <input
              accept="image/jpeg,image/png,image/webp,image/avif"
              hidden
              id="sessionCoverEditInput"
              name="portada"
              ref={archivo}
              type="file"
              onChange={() => formaPortada.current?.requestSubmit()}
            />
            <label className="session-admin-button" htmlFor="sessionCoverEditInput">
              {subiendo ? "Cambiando…" : "Cambiar imagen"}
            </label>
          </form>
          <form action={quitarPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <button disabled={quitando} type="submit">
              {quitando ? "Quitando…" : "Quitar imagen"}
            </button>
          </form>
          <button disabled={!sesion.portada} type="button" onClick={() => setAjuste("ficha")}>
            Ajustar imagen en ficha
          </button>
          <button disabled={!sesion.portada} type="button" onClick={() => setAjuste("miniatura")}>
            Ajustar miniatura
          </button>
          <form action={restaurarPortada}>
            <input name="sesion" type="hidden" value={sesion.id} />
            <button
              className="session-cover-restore"
              disabled={!sesion.puedeRestaurarPortada || restaurando}
              type="submit"
            >
              {restaurando ? "Restableciendo…" : "Restablecer imagen"}
            </button>
          </form>
        </div>
        <p className="session-admin-message" role="status">
          {resultadoPortada.error ??
            resultadoPortada.exito ??
            resultadoQuitar.error ??
            resultadoQuitar.exito ??
            resultadoRestaurar.error ??
            resultadoRestaurar.exito}
        </p>
      </section>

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
            formaPortada.current?.requestSubmit();
            setAjuste(null);
          }}
        />
      )}

      <form action={guardarEstado} className="state-control session-state" data-admin-only="panel" ref={formaEstado}>
        {ocultos(sesion.estado)}
        <b>Estado: {ETIQUETA_ESTADO[sesion.estado]}</b>
        <select
          className="form-input"
          defaultValue={sesion.estado}
          name="estadoVisible"
          disabled={cambiandoEstado}
          onChange={(event) => {
            const hidden = formaEstado.current?.querySelector<HTMLInputElement>('input[name="estado"]');
            if (hidden) hidden.value = event.target.value;
            formaEstado.current?.requestSubmit();
          }}
        >
          <option value="draft">Borrador</option>
          <option value="upcoming">Próxima</option>
          <option value="past">Realizada</option>
          <option value="cancelled">Cancelada</option>
        </select>
        <p className="session-admin-message" role="status">
          {resultadoEstado.error ?? resultadoEstado.exito}
        </p>
      </form>

      <section className="session-details-admin" data-admin-only="panel" id="sessionDetailsAdmin">
        <div className="session-details-admin-head">
          <div className="session-details-admin-copy">
            <span className="mini-kicker">DATOS DE LA SESIÓN</span>
            <b>Título, fecha y lugar</b>
            <small>Solo administración puede modificarlos.</small>
          </div>
          <button type="button" onClick={() => setEditorAbierto((abierto) => !abierto)}>
            {editorAbierto ? "Cerrar edición" : "Editar datos"}
          </button>
        </div>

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
            <div className="admin-actions">
              <button disabled={guardandoDatos} type="submit">
                {guardandoDatos ? "Guardando…" : "Guardar cambios"}
              </button>
              <button type="button" onClick={() => setEditorAbierto(false)}>
                Cancelar
              </button>
            </div>
            <p className="session-admin-message" role="status">
              {resultadoDatos.error ?? resultadoDatos.exito}
            </p>
          </form>
        )}
      </section>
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
        <span className="mini-kicker">{modo === "ficha" ? "IMAGEN EN FICHA" : "MINIATURA"}</span>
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
        <div className="admin-actions">
          <button type="button" onClick={() => {
            setFoco({ x: 0.5, y: 0.5 });
            setZoom(1);
          }}>
            Centrar
          </button>
          <button type="button" onClick={onCancelar}>
            Cancelar
          </button>
          <button disabled={cargando || guardando} type="button" onClick={guardar}>
            {guardando ? "Guardando…" : "Guardar encuadre"}
          </button>
        </div>
      </section>
    </div>
  );
}
