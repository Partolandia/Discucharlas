import { z } from "zod";

const esquemaPublico = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url("Falta NEXT_PUBLIC_SUPABASE_URL"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "Falta NEXT_PUBLIC_SUPABASE_ANON_KEY"),
});

/**
 * Se valida al usarse, no al importarse: así `next build` no exige tener el
 * entorno completo, pero en ejecución falla claro en vez de mandar
 * "undefined" a Supabase.
 *
 * Los accesos son literales a propósito: Next solo inlinea las NEXT_PUBLIC_*
 * si las ve escritas así.
 */
export function entornoPublico() {
  return esquemaPublico.parse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

export const ZONA_HORARIA_CLUB = process.env.CLUB_TIMEZONE ?? "America/Mexico_City";

/**
 * La dirección pública del club: con ella se arman los enlaces que viajan por
 * correo (invitaciones y recuperación de contraseña).
 *
 * En producción manda el dominio del despliegue aunque `NEXT_PUBLIC_SITE_URL`
 * traiga un `localhost` heredado del entorno local: un correo con localhost no
 * le sirve a nadie.
 */
export function urlDelSitio() {
  const declarada = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const despliegue = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : null;

  if (declarada && !(despliegue && /^https?:\/\/(localhost|127\.0\.0\.1)/.test(declarada))) {
    return declarada;
  }
  return despliegue ?? declarada ?? "http://localhost:3000";
}

/** Llave de servicio. Solo servidor: nunca debe llegar al navegador. */
export function llaveDeServicio() {
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!llave) {
    throw new Error(
      "Falta SUPABASE_SERVICE_ROLE_KEY. Se necesita para invitaciones y acceso de invitadas."
    );
  }
  return llave;
}
