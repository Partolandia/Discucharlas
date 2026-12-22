"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/cliente";

/**
 * Los enlaces de los correos de Supabase aterrizan en la portada cuando el
 * proyecto no reconoce el destino que pedimos y cae en su "Site URL". Aquí se
 * reencaminan: si traen un error, a Entrar con el motivo escrito; si traen el
 * canje, a elegir contraseña. Sin esto la persona se queda viendo la portada
 * con la dirección llena de parámetros.
 */
export function RescateDeEnlace() {
  const router = useRouter();

  useEffect(() => {
    const busqueda = new URLSearchParams(window.location.search);
    // Supabase reparte los datos entre la consulta y el fragmento según el flujo.
    const trozo = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const dato = (nombre: string) => busqueda.get(nombre) ?? trozo.get(nombre);

    const limpiar = () => window.history.replaceState(null, "", window.location.pathname);

    const fallo = dato("error_code") ?? dato("error");
    if (fallo) {
      limpiar();
      router.replace(
        `/entrar?motivo=${fallo.includes("expired") ? "enlace-vencido" : "enlace-invalido"}`
      );
      return;
    }

    const codigo = busqueda.get("code");
    if (codigo) {
      limpiar();
      router.replace(
        `/auth/callback?code=${encodeURIComponent(codigo)}&siguiente=/entrar/nueva-contrasena`
      );
      return;
    }

    // Flujo antiguo: la sesión viene entera en el fragmento.
    const acceso = trozo.get("access_token");
    const refresco = trozo.get("refresh_token");
    if (!acceso || !refresco) return;

    crearClienteNavegador()
      .auth.setSession({ access_token: acceso, refresh_token: refresco })
      .then(({ error }) => {
        limpiar();
        router.replace(error ? "/entrar?motivo=enlace-invalido" : "/entrar/nueva-contrasena");
      });
  }, [router]);

  return null;
}
