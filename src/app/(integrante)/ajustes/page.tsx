import { exigirIntegrante } from "@/lib/sesion";
import { IMAGENES } from "@/lib/prototipo";
import { Backline } from "@/components/prototipo/Backline";
import { AjustesCuenta } from "@/components/club/AjustesCuenta";

export const metadata = { title: "Ajustes" };

export default async function Ajustes() {
  const perfil = await exigirIntegrante();
  const rol = perfil.is_owner
    ? "Propietaria · Administradora"
    : perfil.role === "admin"
      ? "Administradora"
      : "Integrante";

  return (
    <section className="page active" id="ajustes">
      <Backline a="/inicio" texto="Volver a Inicio" />

      <header className="account-section-hero settings-section-hero">
        <div className="account-section-copy">
          <div className="eyebrow">MI CUENTA</div>
          <h1 className="page-title">Ajustes</h1>
          <p>Gestiona tu perfil y tus preferencias.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="Collage editorial de ajustes" className="account-section-art" src={IMAGENES.ajustes} />
      </header>

      <AjustesCuenta recibeAvisos={perfil.email_notifications} rol={rol} />
    </section>
  );
}
