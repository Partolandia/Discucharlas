"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirIntegrante } from "@/lib/sesion";
import { guardarImagen, borrarImagen } from "@/lib/imagenes";
import { urlDelSitio } from "@/lib/entorno";

export type Resultado = { error?: string; exito?: string };

const propuestaIntegrante = z.object({
  nombre: z.string().trim().min(1, "¿Cómo se llama?").max(120),
  email: z.union([z.string().trim().email("Ese correo no parece válido."), z.literal("")]),
  nota: z.string().trim().max(1000),
});

/**
 * Una integrante propone a alguien; administración decide si se convierte en
 * invitación. Proponer no da acceso a nadie.
 */
export async function proponerIntegrante(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = propuestaIntegrante.safeParse({
    nombre: datos.get("nombre"),
    email: datos.get("email") ?? "",
    nota: datos.get("nota") ?? "",
  });
  if (!leido.success) return { error: leido.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("member_requests").insert({
    proposed_by: perfil.id,
    invitee_name: leido.data.nombre,
    invitee_email: leido.data.email || null,
    note: leido.data.nota || null,
  });

  if (error) return { error: "No se pudo enviar tu propuesta." };
  revalidatePath("/club");
  return { exito: "Listo. Administración la revisa y decide si le manda invitación." };
}

const perfilEditable = z.object({
  nombre: z.string().trim().min(1, "Tu nombre no puede quedar vacío.").max(80),
  apellido: z.string().trim().max(80),
  telefono: z.string().trim().max(40),
  intereses: z.string().trim().max(1000),
  dia: z.union([z.coerce.number().int().min(1).max(31), z.literal("")]),
  mes: z.union([z.coerce.number().int().min(1).max(12), z.literal("")]),
  color: z.union([z.string().regex(/^#[0-9a-fA-F]{6}$/), z.literal("")]),
  avisos: z.enum(["si", "no"]),
});

const perfilDeOtra = perfilEditable.pick({
  nombre: true,
  apellido: true,
  intereses: true,
  dia: true,
  mes: true,
});

export async function guardarPerfil(_previo: Resultado, datos: FormData): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = perfilEditable.safeParse({
    nombre: datos.get("nombre"),
    apellido: datos.get("apellido") ?? "",
    telefono: datos.get("telefono") ?? "",
    intereses: datos.get("intereses") ?? "",
    dia: datos.get("dia") || "",
    mes: datos.get("mes") || "",
    color: datos.get("color") ?? "",
    avisos: datos.get("avisos") === "si" ? "si" : "no",
  });
  if (!leido.success) return { error: leido.error.issues[0].message };

  const supabase = await crearClienteServidor();
  // RLS acota la fila a la propia; rol, estado y propiedad los bloquea además
  // un trigger, así que aquí no hay forma de escalar privilegios.
  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: leido.data.nombre,
      last_name: leido.data.apellido,
      phone: leido.data.telefono || null,
      interests: leido.data.intereses || null,
      birthday_day: leido.data.dia === "" ? null : leido.data.dia,
      birthday_month: leido.data.mes === "" ? null : leido.data.mes,
      email_notifications: leido.data.avisos === "si",
    })
    .eq("id", perfil.id);

  if (error) return { error: "No se pudo guardar tu perfil." };

  // El color va aparte: si la migración que crea la columna todavía no está
  // aplicada, el resto del perfil ya quedó guardado.
  if (leido.data.color) {
    const { error: fallo } = await supabase
      .from("profiles")
      .update({ avatar_color: leido.data.color })
      .eq("id", perfil.id);
    if (fallo) {
      return { error: "Se guardó tu perfil, pero el color todavía no está disponible." };
    }
  }

  revalidatePath("/perfil");
  revalidatePath("/club");
  revalidatePath("/comunidad");
  return { exito: "Perfil guardado." };
}

/**
 * Administración completa la ficha de otra integrante. La base ya lo permite
 * (`profiles_update_self_or_admin`), pero el permiso se vuelve a comprobar
 * aquí: la UI nunca es la que autoriza.
 */
export async function guardarPerfilDeOtra(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  if (perfil.role !== "admin") return { error: "Solo administración puede editar otras fichas." };

  const id = String(datos.get("integrante") ?? "");
  if (!id) return { error: "No se sabe de quién es la ficha." };

  const leido = perfilDeOtra.safeParse({
    nombre: datos.get("nombre"),
    apellido: datos.get("apellido") ?? "",
    intereses: datos.get("intereses") ?? "",
    dia: datos.get("dia") || "",
    mes: datos.get("mes") || "",
  });
  if (!leido.success) return { error: leido.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: leido.data.nombre,
      last_name: leido.data.apellido,
      interests: leido.data.intereses || null,
      birthday_day: leido.data.dia === "" ? null : leido.data.dia,
      birthday_month: leido.data.mes === "" ? null : leido.data.mes,
    })
    .eq("id", id);

  if (error) return { error: "No se pudo guardar la ficha." };

  revalidatePath("/club");
  revalidatePath(`/club/${id}`);
  return { exito: "Ficha guardada." };
}

/**
 * Foto de perfil. Sin archivo y con `quitar`, la borra; es la pareja de los
 * botones "Cambiar foto" y "Quitar foto" del prototipo.
 */
export async function guardarFotoDePerfil(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const quitar = datos.get("quitar") === "1";

  const nueva = await guardarImagen(datos.get("foto"), `perfiles/${perfil.id}`);
  if (nueva.error) return { error: nueva.error };
  if (!nueva.url && !quitar) return { error: "Elige una imagen primero." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: nueva.url })
    .eq("id", perfil.id);

  if (error) return { error: "No se pudo guardar tu foto." };
  await borrarImagen(perfil.avatar_path);
  revalidatePath("/perfil");
  revalidatePath("/club");
  return { exito: quitar ? "Foto quitada." : "Foto actualizada." };
}

/** Guarda solamente la preferencia del interruptor de Ajustes. */
export async function cambiarAvisos(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const recibir = datos.get("avisos") === "si";
  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("profiles")
    .update({ email_notifications: recibir })
    .eq("id", perfil.id);

  if (error) return { error: "No se pudo actualizar la preferencia." };
  revalidatePath("/ajustes");
  revalidatePath("/perfil");
  return { exito: recibir ? "Recibirás avisos por correo." : "Dejaste de recibir avisos por correo." };
}

/**
 * Envía a la propia integrante el enlace de Supabase para elegir contraseña.
 * No confirma el resultado del proveedor de correo para no filtrar información
 * sobre cuentas del club.
 */
export async function pedirCambioDeContrasena(
  _previo: Resultado,
  _datos: FormData
): Promise<Resultado> {
  void _previo;
  void _datos;
  const perfil = await exigirIntegrante();
  const supabase = await crearClienteServidor();
  await supabase.auth.resetPasswordForEmail(perfil.email, {
    redirectTo: `${urlDelSitio()}/auth/callback?siguiente=/entrar/nueva-contrasena`,
  });
  return { exito: "Si el correo está disponible, recibirás un enlace para elegir tu contraseña." };
}

const nuevaContrasena = z
  .object({
    actual: z.string().min(1, "Escribe tu contraseña actual."),
    nueva: z.string().min(8, "La contraseña nueva debe tener al menos 8 caracteres."),
    confirmacion: z.string(),
  })
  .refine((datos) => datos.nueva === datos.confirmacion, {
    message: "Las dos contraseñas nuevas no coinciden.",
  });

/**
 * Cambio de contraseña desde Ajustes. Se comprueba la contraseña actual antes
 * de actualizarla, así que no depende de que haya SMTP o una URL de retorno
 * configurada para los correos de recuperación.
 */
export async function cambiarContrasena(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  void _previo;
  const perfil = await exigirIntegrante();
  const leido = nuevaContrasena.safeParse({
    actual: datos.get("actual") ?? "",
    nueva: datos.get("nueva") ?? "",
    confirmacion: datos.get("confirmacion") ?? "",
  });
  if (!leido.success) return { error: leido.error.issues[0]?.message ?? "Datos no válidos." };

  const supabase = await crearClienteServidor();
  const { error: errorActual } = await supabase.auth.signInWithPassword({
    email: perfil.email,
    password: leido.data.actual,
  });
  if (errorActual) return { error: "La contraseña actual no coincide." };

  const { error } = await supabase.auth.updateUser({ password: leido.data.nueva });
  if (error) return { error: "No se pudo actualizar la contraseña. Inténtalo otra vez." };

  return { exito: "Contraseña actualizada." };
}

/**
 * Cierra la cuenta de forma recuperable: la suspende y cierra sesión. La
 * función de base garantiza que nunca desaparezca la última administradora.
 */
export async function cerrarCuenta(
  _previo: Resultado,
  _datos: FormData
): Promise<Resultado> {
  void _previo;
  void _datos;
  const perfil = await exigirIntegrante();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("suspend_own_account");
  if (error) return { error: error.message.replace(/^.*?:\s*/, "") || "No se pudo cerrar tu cuenta." };

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return { exito: `La cuenta de ${perfil.first_name} quedó cerrada. Administración puede reactivarla.` };
}
