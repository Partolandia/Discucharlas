"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * Barra de sincronización del prototipo. `router.refresh()` vuelve a pedir la
 * ruta actual y sus datos de servidor, conservando el marco y el scroll.
 */
export function BarraSesiones() {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState("Sesiones actualizadas.");

  function actualizar() {
    setMensaje("Cargando sesiones…");
    iniciar(() => {
      router.refresh();
      // La transición conserva la pantalla anterior mientras llegan los
      // datos. El mensaje final deja claro que la petición se inició sin
      // convertir la barra en una pantalla de carga.
      setMensaje("Sesiones actualizadas.");
    });
  }

  return (
    <aside className="cloud-sync-bar" aria-label="Actualización de sesiones">
      <div>
        <strong>Sesiones del club</strong>
        <span id="cloudFeedback" role="status" aria-live="polite">
          {pendiente ? "Cargando sesiones…" : mensaje}
        </span>
      </div>
      <button id="cloudRefresh" type="button" onClick={actualizar} disabled={pendiente}>
        {pendiente ? "Actualizando…" : "Actualizar"}
      </button>
    </aside>
  );
}
