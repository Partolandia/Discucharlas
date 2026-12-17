"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirIntegrante, exigirAdministradora } from "@/lib/sesion";
import { guardarImagen, borrarImagen } from "@/lib/imagenes";

export type Resultado = { error?: string; exito?: string };

/**
 * Toda acción revalida sesión y permiso además de RLS. La UI puede esconder
 * cosas; esto es lo que impide que alguien llame la acción a mano.
 */

const rsvp = z.object({
  sesion: z.string().uuid(),
  respuesta: z.enum(["yes", "maybe", "no"]),
});

export async function responderAsistencia(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = rsvp.safeParse({
    sesion: datos.get("sesion"),
    respuesta: datos.get("respuesta"),
  });
  if (!leido.success) return { error: "Respuesta no válida." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("session_rsvps")
    .upsert(
      { session_id: leido.data.sesion, user_id: perfil.id, response: leido.data.respuesta },
      { onConflict: "session_id,user_id" }
    );

  if (error) return { error: "No se pudo guardar tu respuesta." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  revalidatePath("/inicio");
  return {};
}

const aporte = z.object({
  sesion: z.string().uuid(),
  categoria: z.enum(["bebida", "fruta", "botana_salada", "botana_dulce", "ensalada", "pan", "otro"]),
});

/**
 * Alterna una categoría. Quien decide si se pone o se quita es el servidor
 * leyendo el estado actual: si lo mandara el cliente, dos toques rápidos
 * podrían pelearse y dejar la selección al revés.
 */
export async function alternarAporte(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = aporte.safeParse({
    sesion: datos.get("sesion"),
    categoria: datos.get("categoria"),
  });
  if (!leido.success) return { error: "Categoría no válida." };

  const supabase = await crearClienteServidor();
  const { data: existente } = await supabase
    .from("session_bring_selections")
    .select("id")
    .eq("session_id", leido.data.sesion)
    .eq("user_id", perfil.id)
    .eq("category", leido.data.categoria)
    .maybeSingle();

  const { error } = existente
    ? await supabase.from("session_bring_selections").delete().eq("id", existente.id)
    : await supabase.from("session_bring_selections").insert({
        session_id: leido.data.sesion,
        user_id: perfil.id,
        category: leido.data.categoria,
      });

  if (error) return { error: "No se pudo guardar lo que llevas." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return {};
}

const detalleOtro = z.object({
  sesion: z.string().uuid(),
  detalle: z.string().trim().max(120),
});

/** Guarda el "¿qué otra cosa?" de la categoría Otro. */
export async function guardarDetalleOtro(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = detalleOtro.safeParse({
    sesion: datos.get("sesion"),
    detalle: datos.get("detalle") ?? "",
  });
  if (!leido.success) return { error: "Ese detalle es demasiado largo." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("session_bring_selections").upsert(
    {
      session_id: leido.data.sesion,
      user_id: perfil.id,
      category: "otro",
      detail: leido.data.detalle || null,
    },
    { onConflict: "session_id,user_id,category" }
  );

  if (error) return { error: "No se pudo guardar el detalle." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return { exito: "Guardado." };
}

const nota = z.object({
  sesion: z.string().uuid(),
  texto: z.string().max(20000),
});

export async function guardarNotaPrivada(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = nota.safeParse({ sesion: datos.get("sesion"), texto: datos.get("texto") ?? "" });
  if (!leido.success) return { error: "La nota es demasiado larga." };

  const supabase = await crearClienteServidor();
  // RLS solo deja tocar la fila propia: aunque manipularan user_id, no pasaría.
  const { error } = await supabase
    .from("session_private_notes")
    .upsert(
      { session_id: leido.data.sesion, user_id: perfil.id, note: leido.data.texto },
      { onConflict: "session_id,user_id" }
    );

  if (error) return { error: "No se pudo guardar tu nota." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return { exito: "Guardada. Solo tú la ves." };
}

const calificacion = z.object({
  sesion: z.string().uuid(),
  rubro: z.enum(["topic", "content", "discussion", "experience"]),
  valor: z.coerce.number().int().min(1).max(5),
});

/** Cada rubro se guarda por separado: se puede votar uno y volver luego. */
export async function calificarEpisodio(
  _previo: Resultado,
  datos: FormData
): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const [rubro, valor] = String(datos.get("voto") ?? "").split(":");
  const leido = calificacion.safeParse({
    sesion: datos.get("sesion"),
    rubro,
    valor,
  });
  if (!leido.success) return { error: "Calificación no válida." };

  const supabase = await crearClienteServidor();
  const fila = {
    session_id: leido.data.sesion,
    user_id: perfil.id,
    topic: leido.data.rubro === "topic" ? leido.data.valor : undefined,
    content: leido.data.rubro === "content" ? leido.data.valor : undefined,
    discussion: leido.data.rubro === "discussion" ? leido.data.valor : undefined,
    experience: leido.data.rubro === "experience" ? leido.data.valor : undefined,
  };
  const { error } = await supabase
    .from("session_ratings")
    .upsert(fila, { onConflict: "session_id,user_id" });

  if (error) return { error: "No se pudo guardar tu calificación." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return {};
}

/** Una foto del encuentro. Cualquier integrante sube; cada quien borra la suya. */
export async function subirFoto(_previo: Resultado, datos: FormData): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const sesion = z.string().uuid().safeParse(datos.get("sesion"));
  if (!sesion.success) return { error: "No se sabe de qué Discucharla." };

  const archivos = datos.getAll("fotos").filter((f) => f instanceof File && f.size > 0);
  if (archivos.length === 0) return { error: "Elige al menos una foto." };

  const supabase = await crearClienteServidor();
  for (const archivo of archivos) {
    const subida = await guardarImagen(archivo, `sesiones/${sesion.data}/fotos`);
    if (subida.error) return { error: subida.error };
    const { error } = await supabase.from("session_photos").insert({
      session_id: sesion.data,
      user_id: perfil.id,
      url: subida.url!,
    });
    if (error) return { error: "No se pudo guardar la foto." };
  }

  revalidatePath(`/discucharla/${sesion.data}`);
  return { exito: archivos.length === 1 ? "Foto subida." : `${archivos.length} fotos subidas.` };
}

export async function borrarFoto(_previo: Resultado, datos: FormData): Promise<Resultado> {
  await exigirIntegrante();
  const foto = z.string().uuid().safeParse(datos.get("foto"));
  if (!foto.success) return { error: "No se sabe qué foto." };

  const supabase = await crearClienteServidor();
  const { data: fila } = await supabase
    .from("session_photos")
    .select("session_id, url")
    .eq("id", foto.data)
    .maybeSingle();

  // RLS decide si se puede: solo su autora o administración.
  const { error } = await supabase.from("session_photos").delete().eq("id", foto.data);
  if (error) return { error: "No se pudo quitar la foto." };

  await borrarImagen(fila?.url);
  if (fila) revalidatePath(`/discucharla/${fila.session_id}`);
  return { exito: "Foto quitada." };
}

const comentario = z.object({
  sesion: z.string().uuid(),
  cuerpo: z.string().trim().min(1, "Escribe algo antes de enviar.").max(4000),
});

export async function comentar(_previo: Resultado, datos: FormData): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = comentario.safeParse({
    sesion: datos.get("sesion"),
    cuerpo: datos.get("cuerpo"),
  });
  if (!leido.success) return { error: leido.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("session_comments").insert({
    session_id: leido.data.sesion,
    user_id: perfil.id,
    body: leido.data.cuerpo,
  });

  if (error) return { error: "No se pudo publicar tu comentario." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return {};
}

const resumen = z.object({
  sesion: z.string().uuid(),
  texto: z.string().trim().max(5000),
});

/**
 * El resumen del episodio lo escribe administración y lo lee todo el club.
 * Aquí se vuelve a pedir el permiso aunque la pantalla ya esconda el campo:
 * esconder no es impedir.
 */
export async function guardarResumen(_previo: Resultado, datos: FormData): Promise<Resultado> {
  await exigirAdministradora();
  const leido = resumen.safeParse({ sesion: datos.get("sesion"), texto: datos.get("texto") ?? "" });
  if (!leido.success) return { error: "El resumen es demasiado largo." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("sessions")
    .update({ summary: leido.data.texto || null })
    .eq("id", leido.data.sesion);

  if (error) return { error: "No se pudo guardar el resumen." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return { exito: "Resumen guardado. Ya lo ve todo el club." };
}

const material = z.object({
  sesion: z.string().uuid(),
  titulo: z.string().trim().min(1, "Ponle un título.").max(160),
  url: z.string().trim().url("Ese enlace no parece válido."),
});

export async function agregarEnlace(_previo: Resultado, datos: FormData): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const leido = material.safeParse({
    sesion: datos.get("sesion"),
    titulo: datos.get("titulo"),
    url: datos.get("url"),
  });
  if (!leido.success) return { error: leido.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("session_materials").insert({
    session_id: leido.data.sesion,
    user_id: perfil.id,
    type: "link",
    title: leido.data.titulo,
    url_or_path: leido.data.url,
  });

  if (error) return { error: "No se pudo guardar el enlace." };
  revalidatePath(`/discucharla/${leido.data.sesion}`);
  return {};
}

/** Una imagen compartida con el resto de materiales, no del encuentro. */
export async function agregarImagen(_previo: Resultado, datos: FormData): Promise<Resultado> {
  const perfil = await exigirIntegrante();
  const sesion = z.string().uuid().safeParse(datos.get("sesion"));
  if (!sesion.success) return { error: "No se sabe de qué Discucharla." };

  const archivo = datos.get("imagen");
  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Elige una imagen." };

  const subida = await guardarImagen(archivo, `sesiones/${sesion.data}/materiales`);
  if (subida.error) return { error: subida.error };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("session_materials").insert({
    session_id: sesion.data,
    user_id: perfil.id,
    type: "image",
    title: archivo.name.replace(/\.[a-z0-9]+$/i, "") || "Imagen",
    url_or_path: subida.url!,
    mime_type: archivo.type || null,
  });

  if (error) return { error: "No se pudo guardar la imagen." };
  revalidatePath(`/discucharla/${sesion.data}`);
  return { exito: "Imagen compartida." };
}
