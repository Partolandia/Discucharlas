import "server-only";

import { createHash, randomBytes, randomInt } from "node:crypto";

/**
 * Los tokens y claves se guardan hasheados: si alguien llega a leer la tabla,
 * no obtiene nada con lo que entrar. El valor en claro se muestra una sola vez,
 * al crearlo.
 */
export function hashear(valor: string) {
  return createHash("sha256").update(valor.trim()).digest("hex");
}

/** Token de invitación: largo, aleatorio y seguro para poner en una URL. */
export function nuevoToken() {
  return randomBytes(32).toString("base64url");
}

/*
 * Esta clave se dicta y se escribe a mano. Una palabra del vocabulario del
 * club con tres números es bastante más recordable que una serie opaca sin
 * convertirla en credencial de cuenta: las invitadas no se autentican y el
 * servidor sigue validando su hash antes de dar acceso.
 */
const PALABRAS_INVITADA = ["CIRCULO", "CHARLA", "ESCUCHA", "PODCAST", "SESION", "CLUB"];

export function nuevaClaveDeInvitada() {
  const palabra = PALABRAS_INVITADA[randomInt(PALABRAS_INVITADA.length)];
  const numeros = randomInt(100, 1000);
  return `${palabra}-${numeros}`;
}

/** Normaliza lo que teclea una invitada antes de compararlo. */
export function normalizarClave(valor: string) {
  return valor.trim().toUpperCase().replace(/\s+/g, "");
}
