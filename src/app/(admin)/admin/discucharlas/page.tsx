import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { IMAGENES } from "@/lib/prototipo";
import { Backline } from "@/components/prototipo/Backline";
import { FormularioAccion } from "@/components/admin/FormularioAccion";
import { PortadaDiscucharla } from "@/components/admin/PortadaDiscucharla";
import { EstadoNuevaFicha } from "@/components/admin/EstadoNuevaFicha";
import { crearDiscucharla } from "@/app/(admin)/admin/acciones";

export const metadata = { title: "Crear Discucharla" };

export default async function AdminDiscucharlas({
  searchParams,
}: {
  searchParams: Promise<{ proxima?: string }>;
}) {
  const { proxima } = await searchParams;
  const supabase = await crearClienteServidor();
  const { data: sesiones } = await supabase
    .from("sessions")
    .select("*")
    .order("date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  // El historial manda aquí con `?proxima=1` desde "+ Crear Nueva Ficha".
  const naceProxima = proxima === "1";
  const proximaActual =
    (sesiones ?? []).find((s) => s.status === "upcoming")?.episode_title ?? null;

  return (
    <section className="page active" id="crear" data-admin-page="true">
      <Backline a="/admin" texto="Volver a Administración" />

      <header className="editorial-head calendar-head admin-editorial-head create-editorial-head header-with-admin-art">
        <div className="editorial-head-copy">
          <div className="eyebrow">ADMINISTRACIÓN · NUEVA FICHA</div>
          <h1 className="page-title">Crear Discucharla</h1>
          <p>Define la sesión y decide cuándo entra al circuito del club.</p>
        </div>
        <div className="editorial-head-admin-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGENES.adminCrear} alt="Crear" />
        </div>
      </header>

      <div className="create-status-note">
        <span>01</span>
        <div>
          <b>Contenido de la sesión</b>
          <small>
            Estos datos alimentan Inicio, Calendario, la ficha y Historial de Discucharlas.
          </small>
        </div>
      </div>

      <FormularioAccion
        accion={crearDiscucharla}
        avisoAlPie
        clase="new create-save-primary"
        etiquetaEnvio="Guardar ficha"
        id="saveSessionBtn"
      >
        <div className="form-card create-form-card">
          <div className="create-field">
            <label htmlFor="createTitle">TÍTULO DEL EPISODIO</label>
            <input
              className="form-input"
              id="createTitle"
              name="episodio"
              required
              maxLength={200}
              placeholder="Puedes completarlo después si es un borrador"
            />
          </div>
          <div className="create-field">
            <label htmlFor="createPodcast">NOMBRE DEL PODCAST · OPCIONAL</label>
            <input
              className="form-input"
              id="createPodcast"
              name="podcast"
              maxLength={200}
              placeholder="Opcional"
            />
          </div>
          <div className="create-field">
            <label htmlFor="createLink">ENLACE DEL EPISODIO · OPCIONAL</label>
            <input
              className="form-input"
              id="createLink"
              name="url"
              type="url"
              placeholder="Opcional · https://…"
            />
          </div>
          <div className="create-field">
            <label htmlFor="resumen">RESUMEN · OPCIONAL</label>
            <textarea className="form-input" id="resumen" name="resumen" rows={3} maxLength={4000} />
          </div>
          <PortadaDiscucharla />
        </div>

        <div className="create-status-note create-status-note-second">
          <span>02</span>
          <div>
            <b>Encuentro y estado</b>
            <small>“Próxima” la convierte en la sesión activa que aparece en Inicio.</small>
          </div>
        </div>

        <div className="form-card create-form-card create-form-card-compact">
          <div className="create-field">
            <label htmlFor="createDate">FECHA Y HORA</label>
            <input className="form-input" id="createDate" name="fecha" type="date" />
            <p className="cloud-date-hint">Fecha y hora de Ciudad de México.</p>
          </div>
          <div className="create-field">
            <label htmlFor="inicio">EMPIEZA</label>
            <input className="form-input" id="inicio" name="inicio" type="time" />
          </div>
          <div className="create-field">
            <label htmlFor="fin">TERMINA</label>
            <input className="form-input" id="fin" name="fin" type="time" />
          </div>
          <div className="create-field">
            <label htmlFor="createPlace">LUGAR</label>
            <input
              className="form-input"
              id="createPlace"
              name="lugar"
              maxLength={200}
              placeholder="Opcional"
            />
          </div>
          <EstadoNuevaFicha
            inicial={naceProxima ? "upcoming" : "draft"}
            proximaActual={proximaActual}
          />
        </div>

        <p className="cloud-date-hint">
          Puedes guardar un borrador incompleto y terminarlo después. Podcast, enlace, imagen y
          lugar son opcionales.
        </p>
      </FormularioAccion>

      <p className="create-ver-fichas">
        Las fichas que ya existen se consultan en{" "}
        <Link href="/admin/fichas">Administración · Ver fichas</Link>.
      </p>
    </section>
  );
}
