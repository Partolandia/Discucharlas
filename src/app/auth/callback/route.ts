import { NextResponse, type NextRequest } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/** Canjea el código de los enlaces de correo (recuperación, confirmación). */
export async function GET(peticion: NextRequest) {
  const url = new URL(peticion.url);
  const codigo = url.searchParams.get("code");
  const siguiente = url.searchParams.get("siguiente") ?? "/inicio";

  // Solo destinos internos: un `siguiente` absoluto sería un redirect abierto.
  const destino = siguiente.startsWith("/") ? siguiente : "/inicio";

  /*
   * Sin código no siempre hay error: los enlaces del flujo antiguo traen la
   * sesión en el fragmento, que el navegador no manda al servidor pero sí
   * arrastra hasta el destino. Allá la recoge `RescateDeEnlace`.
   */
  if (!codigo) {
    if (url.searchParams.get("error") ?? url.searchParams.get("error_code")) {
      return NextResponse.redirect(new URL("/entrar?motivo=enlace-vencido", url.origin));
    }
    return NextResponse.redirect(new URL(destino, url.origin));
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.exchangeCodeForSession(codigo);

  if (error) {
    return NextResponse.redirect(new URL("/entrar?motivo=enlace-vencido", url.origin));
  }

  return NextResponse.redirect(new URL(destino, url.origin));
}
