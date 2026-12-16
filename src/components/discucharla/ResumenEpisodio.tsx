/**
 * El resumen del episodio tal como lo lee el club. Escribirlo es cosa de
 * administración y vive en "Administrar contenido", arriba de la ficha, para
 * no repetir dos veces el mismo texto.
 */
export function ResumenEpisodio({
  resumen,
  esAdmin,
}: {
  resumen: string | null;
  esAdmin: boolean;
}) {
  return (
    <section className="content-card session-card session-card-summary">
      <div className="session-card-icon">“</div>
      <span className="mini-kicker">RESUMEN</span>
      <h2>De qué trata este episodio</h2>
      <div>
        {resumen ? (
          <p style={{ whiteSpace: "pre-line" }}>{resumen}</p>
        ) : (
          <p className="compact-empty">
            {esAdmin
              ? "Todavía no hay resumen. Escríbelo en Administrar contenido y lo verá todo el club."
              : "Aún no agregamos el resumen de este episodio."}
          </p>
        )}
      </div>
    </section>
  );
}
