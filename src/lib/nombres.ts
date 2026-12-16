/** "MJ" a partir de "María José": lo que el prototipo pinta en los avatares. */
export function iniciales(nombre: string) {
  return (
    nombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join("") || "?"
  );
}

/**
 * Paleta de avatares: los colores del club entre los que cada integrante
 * elige el suyo en su perfil.
 */
export const ACENTOS = [
  { valor: "#8e79ad", nombre: "Lila" },
  { valor: "#61758d", nombre: "Azul" },
  { valor: "#c98389", nombre: "Rosa" },
  { valor: "#f05d50", nombre: "Coral" },
  { valor: "#7f8750", nombre: "Olivo" },
  { valor: "#c7a05a", nombre: "Ocre" },
  { valor: "#007c91", nombre: "Aqua" },
  { valor: "#24152e", nombre: "Berenjena" },
];

/**
 * Acento de cada integrante. Si todavía no ha elegido color, se deriva del id
 * para que al menos le toque siempre el mismo.
 */
export function acentoDe(id: string, elegido?: string | null) {
  if (elegido) return elegido;
  let suma = 0;
  for (const letra of id) suma = (suma + letra.charCodeAt(0)) % 997;
  return ACENTOS[suma % ACENTOS.length].valor;
}
