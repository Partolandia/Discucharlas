import ExcelJS from "exceljs";
import { TITULOS, CLAVES, type Renglon } from "./exportar-libro.ts";

/**
 * Lectura del .xlsx del club, sin acceso a datos.
 *
 * El archivo que se sube es el mismo que se descarga, pero llenado a mano: las
 * columnas pueden venir en otro orden, las fechas como texto o como fecha de
 * Excel, y los enlaces convertidos en hipervínculos. Aquí se normaliza todo
 * eso; decidir qué se guarda es cosa de la acción.
 */

export type FichaDelLibro = {
  /** El DC-#### que traía el archivo, si venía. */
  folio: string | null;
  episodio: string;
  podcast: string;
  enlace: string | null;
  fecha: string | null;
  inicio: string | null;
  fin: string | null;
  lugar: string | null;
  estado: "past" | "upcoming" | "cancelled" | "draft";
  resumen: string | null;
};

const ESTADOS: Record<string, FichaDelLibro["estado"]> = {
  realizada: "past",
  proxima: "upcoming",
  cancelada: "cancelled",
  borrador: "draft",
};

/** Sin acentos ni mayúsculas: el Excel lo llena gente, no un programa. */
function plano(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function texto(celda: ExcelJS.CellValue): string {
  if (celda === null || celda === undefined) return "";
  if (typeof celda === "string") return celda.trim();
  if (typeof celda === "number") return String(celda);
  if (celda instanceof Date) return fechaISO(celda);
  if (typeof celda === "object") {
    const v = celda as { text?: string; hyperlink?: string; result?: unknown; richText?: { text: string }[] };
    if (Array.isArray(v.richText)) return v.richText.map((t) => t.text).join("").trim();
    if (typeof v.text === "string") return v.text.trim();
    if (typeof v.hyperlink === "string") return v.hyperlink.trim();
    if (v.result !== undefined) return texto(v.result as ExcelJS.CellValue);
  }
  return String(celda).trim();
}

/** Excel guarda las fechas en UTC; aquí solo interesa el día. */
function fechaISO(fecha: Date) {
  return fecha.toISOString().slice(0, 10);
}

function comoFecha(celda: ExcelJS.CellValue): string | null {
  if (celda instanceof Date) return fechaISO(celda);
  const crudo = texto(celda);
  if (!crudo) return null;
  const iso = crudo.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  // dd/mm/aaaa, que es como lo escribe Excel en español.
  const latino = crudo.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (latino) {
    const [, d, m, a] = latino;
    return `${a}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return null;
}

function comoHora(celda: ExcelJS.CellValue): string | null {
  if (celda instanceof Date) return celda.toISOString().slice(11, 16);
  const crudo = texto(celda);
  const m = crudo.match(/^(\d{1,2}):(\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : null;
}

export type LecturaDelLibro = {
  fichas: FichaDelLibro[];
  /** Renglones que no se pudieron leer, con el porqué en claro. */
  descartados: { renglon: number; motivo: string }[];
};

export async function leerLibroDelHistorial(datos: ArrayBuffer): Promise<LecturaDelLibro> {
  const libro = new ExcelJS.Workbook();
  await libro.xlsx.load(datos);

  const hoja =
    libro.worksheets.find((h) => plano(h.name) === "discucharlas") ?? libro.worksheets[0];
  if (!hoja) return { fichas: [], descartados: [{ renglon: 0, motivo: "El archivo viene vacío." }] };

  // Las columnas se buscan por su título, no por su posición.
  const encabezado = hoja.getRow(1);
  const columnas = new Map<keyof Renglon, number>();
  encabezado.eachCell((celda, n) => {
    const titulo = plano(texto(celda.value));
    const i = TITULOS.findIndex((t) => plano(t) === titulo);
    if (i >= 0) columnas.set(CLAVES[i], n);
  });

  const falta = (["episodio", "podcast", "fecha"] as const).filter((c) => !columnas.has(c));
  if (falta.length > 0) {
    return {
      fichas: [],
      descartados: [
        {
          renglon: 1,
          motivo: `El archivo no trae las columnas ${falta.join(", ")}. Descarga el Excel y llena ese mismo formato.`,
        },
      ],
    };
  }

  const celda = (fila: ExcelJS.Row, clave: keyof Renglon) => {
    const n = columnas.get(clave);
    return n ? fila.getCell(n).value : null;
  };

  const fichas: FichaDelLibro[] = [];
  const descartados: LecturaDelLibro["descartados"] = [];

  hoja.eachRow((fila, n) => {
    if (n === 1) return;
    const episodio = texto(celda(fila, "episodio"));
    const podcast = texto(celda(fila, "podcast"));
    if (!episodio && !podcast) return; // renglón en blanco

    if (!episodio) {
      descartados.push({ renglon: n, motivo: "Sin episodio" });
      return;
    }
    const fecha = comoFecha(celda(fila, "fecha"));
    if (!fecha) {
      descartados.push({ renglon: n, motivo: "Sin fecha o con una fecha que no se entiende" });
      return;
    }

    const estado = ESTADOS[plano(texto(celda(fila, "estado")))] ?? "past";

    fichas.push({
      folio: texto(celda(fila, "id")) || null,
      episodio,
      podcast: podcast || "Sin podcast",
      enlace: texto(celda(fila, "enlace")) || null,
      fecha,
      inicio: comoHora(celda(fila, "inicio")),
      fin: comoHora(celda(fila, "fin")),
      lugar: texto(celda(fila, "lugar")) || null,
      estado,
      resumen: texto(celda(fila, "resumen")) || null,
    });
  });

  return { fichas, descartados };
}

/** La llave del distinto, igual que el índice único de la base. */
export function llaveDeFicha(episodio: string, fecha: string | null) {
  return `${episodio.trim().toLowerCase()}|${fecha ?? ""}`;
}
