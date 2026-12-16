import { notFound } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirIntegrante } from "@/lib/sesion";
import { directorioDelClub } from "@/lib/club";
import { Avatar } from "@/components/club/Avatar";
import { FichaDeIntegrante } from "@/components/club/FichaDeIntegrante";
import { Backline } from "@/components/prototipo/Backline";

const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

export default async function PerfilDeIntegrante({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const perfil = await exigirIntegrante();
  const esAdmin = perfil.role === "admin";

  const supabase = await crearClienteServidor();
  const [directorio, asistencias] = await Promise.all([
    directorioDelClub(),
    supabase.from("session_attendance").select("user_id").eq("present", true).eq("user_id", id),
  ]);

  const integrante = directorio.get(id);
  if (!integrante) notFound();

  const nombre = [integrante.first_name, integrante.last_name].filter(Boolean).join(" ").trim();
  const sesiones = asistencias.data?.length ?? 0;

  return (
    <section className="page active" id="perfil-integrante">
      <Backline a="/club" texto="Volver al Club" />

      <header className="member-profile-hero">
        <Avatar color={integrante.avatar_color} id={integrante.id} nombre={nombre} tamano={72} />
        <p className="member-profile-role">
          Integrante{integrante.role === "admin" && " · Administradora"}
        </p>
        <h1>{nombre}</h1>
        <p className="member-profile-count">
          {sesiones} {sesiones === 1 ? "discucharla" : "discucharlas"}
        </p>
      </header>

      {integrante.bio && (
        <section className="content-card member-profile-card">
          <h2>Sobre ella</h2>
          <p>{integrante.bio}</p>
        </section>
      )}

      {esAdmin ? (
        <FichaDeIntegrante integrante={integrante} />
      ) : (
        <>
          <section className="content-card member-profile-card">
            <h2>Le interesa</h2>
            <p>{integrante.interests || "Todavía no lo ha escrito."}</p>
          </section>

          <section className="content-card member-profile-card">
            <h2>Cumple</h2>
            <p>
              {integrante.birthday_day && integrante.birthday_month
                ? `${integrante.birthday_day} de ${MESES[integrante.birthday_month - 1]}`
                : "Todavía no lo ha escrito."}
            </p>
          </section>
        </>
      )}
    </section>
  );
}
