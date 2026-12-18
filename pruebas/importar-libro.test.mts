/**
 * Comprueba que el .xlsx que se sube se lee igual que se escribió: mismas
 * columnas, fechas entendidas, estados traducidos y renglones a medias fuera.
 *
 *   npm run test:importar
 */
import assert from "node:assert/strict";
import { libroDelHistorial, type Renglon } from "../src/lib/exportar-libro.ts";
import { leerLibroDelHistorial, llaveDeFicha } from "../src/lib/importar-libro.ts";

const renglon = (parcial: Partial<Renglon>): Renglon => ({
  uuid: "00000000-0000-0000-0000-000000000000",
  id: "DC-0001",
  episodio: "Saltar el muro",
  podcast: "Radio Ambulante",
  fecha: "2025-02-21",
  inicio: "",
  fin: "",
  lugar: "Altamira",
  estado: "Realizada",
  enlace: "https://open.spotify.com/episode/abc",
  resumen: "Sobre la eutanasia.",
  asistentes: "",
  numeroAsistentes: "",
  calificacion: "",
  comentarios: "",
  ...parcial,
});

const comoArrayBuffer = (b: Buffer) =>
  b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

// Ida y vuelta: lo que se descarga se vuelve a leer sin perder nada.
{
  const libro = await libroDelHistorial([
    renglon({}),
    renglon({
      id: "DC-0002",
      episodio: "Ramadan",
      fecha: "2025-03-21",
      estado: "Próxima",
      inicio: "19:00",
      fin: "22:00",
    }),
  ]);
  const { fichas, descartados } = await leerLibroDelHistorial(comoArrayBuffer(libro));

  assert.equal(descartados.length, 0);
  assert.equal(fichas.length, 2);
  assert.equal(fichas[0].folio, "DC-0001");
  assert.equal(fichas[0].episodio, "Saltar el muro");
  assert.equal(fichas[0].fecha, "2025-02-21");
  assert.equal(fichas[0].estado, "past");
  assert.equal(fichas[0].inicio, null);
  assert.equal(fichas[1].estado, "upcoming");
  assert.equal(fichas[1].inicio, "19:00");
  assert.equal(fichas[1].fin, "22:00");
}

// Un renglón sin fecha no es una ficha: se reporta en vez de colarse.
{
  const libro = await libroDelHistorial([renglon({ fecha: "" }), renglon({ episodio: "" })]);
  const { fichas, descartados } = await leerLibroDelHistorial(comoArrayBuffer(libro));

  assert.equal(fichas.length, 0);
  assert.equal(descartados.length, 2);
}

// El distinto no distingue mayúsculas ni espacios de sobra.
assert.equal(llaveDeFicha("  Saltar el Muro ", "2025-02-21"), llaveDeFicha("saltar el muro", "2025-02-21"));
assert.notEqual(llaveDeFicha("Saltar el muro", "2025-02-21"), llaveDeFicha("Saltar el muro", "2025-02-22"));

console.log("ok: el Excel que se descarga se vuelve a leer completo");
