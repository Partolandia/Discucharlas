import { CascaronPublico } from "@/components/CascaronPublico";
import { FormularioNuevaContrasena } from "@/components/FormularioNuevaContrasena";
import { RescateDeEnlace } from "@/components/RescateDeEnlace";

export const metadata = { title: "Contraseña nueva" };

export default function NuevaContrasena() {
  return (
    <CascaronPublico titulo="Elige tu contraseña" entrada="Y te llevamos de vuelta al club.">
      {/* El enlace del correo puede traer la sesión en el fragmento. */}
      <RescateDeEnlace />
      <FormularioNuevaContrasena />
    </CascaronPublico>
  );
}
