import { exigirIntegrante } from "@/lib/sesion";
import { Backline } from "@/components/prototipo/Backline";
import { FormularioContrasena } from "@/components/club/FormularioContrasena";

export const metadata = { title: "Cambiar contraseña" };

export default async function CambiarContrasena() {
  await exigirIntegrante();

  return (
    <section className="page active" id="cambiar-contrasena">
      <Backline a="/ajustes" texto="Volver a Ajustes" />
      <header className="password-change-head">
        <div className="eyebrow">MI CUENTA</div>
        <h1 className="page-title">Cambiar contraseña</h1>
        <p>Confirma tu contraseña actual y elige una nueva para entrar al club.</p>
      </header>
      <FormularioContrasena />
    </section>
  );
}
