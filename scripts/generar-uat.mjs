/**
 * Genera el formato de UAT que llenan las integrantes mientras prueban la app.
 *
 *   node scripts/generar-uat.mjs [destino.xlsx]
 */
import ExcelJS from "exceljs";
import { resolve } from "node:path";

const AUB = "FF24152E";
const PAPEL = "FFFBF6EE";
const TINTA_SUAVE = "FF5D555B";
const EQUIPO = "FFE8F5F6";
const EJEMPLO = "FFF6F1EA";
const LINEA = "FFDED2C5";

const LISTAS = {
  // Dispositivo y forma de abrirla van juntos: son dos preguntas con una sola
  // respuesta y pedirlas por separado cansa a quien llena el formato.
  dispositivo: [
    "iPhone — app instalada",
    "iPhone — navegador",
    "Android — app instalada",
    "Android — navegador",
    "Computadora",
  ],
  seccion: [
    "Inicio",
    "Calendario",
    "Propuestas",
    "Comunidad",
    "Club",
    "Mi perfil",
    "Historial de Discucharlas",
    "Ficha de una Discucharla",
    "Entrar / contraseña",
    "Crear mi cuenta",
    "Administración",
    "Toda la app",
  ],
  tipo: ["Falla", "Omisión", "Sugerencia"],
  gravedad: ["Me bloquea", "Me estorba", "Detalle menor"],
  estado: ["Nuevo", "En revisión", "Arreglado", "No procede"],
};

const COLUMNAS = [
  { titulo: "Folio", ancho: 8, lista: null },
  { titulo: "Fecha", ancho: 12, lista: null },
  { titulo: "Quién reporta", ancho: 18, lista: null },
  { titulo: "Dispositivo", ancho: 24, lista: "dispositivo" },
  { titulo: "Sección", ancho: 24, lista: "seccion" },
  { titulo: "Tipo", ancho: 13, lista: "tipo" },
  { titulo: "Qué tan grave", ancho: 15, lista: "gravedad" },
  { titulo: "Qué pasó", ancho: 62, lista: null, largo: true },
  { titulo: "Qué esperabas que pasara", ancho: 42, lista: null, largo: true },
  { titulo: "Estado", ancho: 14, lista: "estado", equipo: true },
  { titulo: "Notas del equipo", ancho: 38, lista: null, largo: true, equipo: true },
];

const EJEMPLO_FILA = [
  1,
  "22/12/2026",
  "Ana (ejemplo, bórralo)",
  "iPhone — app instalada",
  "Propuestas",
  "Falla",
  "Me bloquea",
  "En la pantalla de votación toco «Votar» y no pasa nada: el botón se queda gris y mi voto no se guarda. Me pasó las tres veces que lo intenté.",
  "Que se marcara mi voto y apareciera el resultado.",
  "Nuevo",
  "",
];

const RENGLONES = 300;

const libro = new ExcelJS.Workbook();
libro.creator = "Discucharlas";
libro.created = new Date();

/* ---------------------------------------------------------------- Portada */

const guia = libro.addWorksheet("Cómo reportar", {
  views: [{ showGridLines: false }],
});
guia.columns = [{ width: 4 }, { width: 104 }];

const TEXTO = [
  ["titulo", "Pruebas de Discucharlas"],
  [
    "entrada",
    "Gracias por probar la app antes de abrirla al club. Lo que anotes aquí es lo que se arregla.",
  ],
  ["espacio", ""],
  ["seccion", "Cómo llenarlo"],
  [
    "parrafo",
    "Usa la hoja «Reportes»: un renglón por cosa que notes. No hay reporte de más ni demasiado pequeño; si dudaste un segundo frente a la pantalla, eso ya vale la pena anotarlo.",
  ],
  [
    "parrafo",
    "Casi todo se elige de una lista; solo hay dos cosas que escribir. Las dos últimas columnas, en azul claro, son del equipo: déjalas en blanco.",
  ],
  ["espacio", ""],
  ["seccion", "Qué va en cada tipo"],
  ["punto", "Falla — algo no funciona: un botón que no responde, un error en pantalla, datos que no se guardan."],
  ["punto", "Omisión — falta algo que esperabas encontrar: un dato, una opción, una pantalla."],
  ["punto", "Sugerencia — funciona, pero se podría entender mejor o ser más cómodo."],
  ["espacio", ""],
  ["seccion", "Qué tan grave"],
  ["punto", "Me bloquea — no puedo seguir usando la app por eso."],
  ["punto", "Me estorba — puedo seguir, pero dando un rodeo."],
  ["punto", "Detalle menor — no estorba; se ve raro o suena raro."],
  ["espacio", ""],
  ["seccion", "Lo que más ayuda"],
  [
    "parrafo",
    "Escribe «qué pasó» y «qué esperabas que pasara» como se lo contarías a una amiga. Dentro de «qué pasó» di en qué pantalla o botón fue y si te pasó una vez o siempre: con eso se arregla al doble de rápido.",
  ],
  [
    "parrafo",
    "Si mandas captura de pantalla por WhatsApp, pon el folio del renglón en el mensaje para no perder cuál es cuál.",
  ],
  ["espacio", ""],
  ["seccion", "Qué vale la pena recorrer"],
  ["punto", "Crear tu cuenta desde el enlace e instalar la app en tu teléfono."],
  ["punto", "Inicio: la próxima discucharla, confirmar si vas y qué llevas."],
  ["punto", "Propuestas: proponer un episodio y votar."],
  ["punto", "Historial: buscar una discucharla pasada, calificarla, ver sus fotos."],
  ["punto", "Comunidad: abrir una conversación y responder."],
  ["punto", "Club y tu perfil: tus datos, tu foto, cerrar sesión y volver a entrar."],
  ["punto", "Olvidé mi contraseña: pedir el enlace y elegir una nueva."],
];

for (const [clase, texto] of TEXTO) {
  const fila = guia.addRow(["", texto]);
  const celda = fila.getCell(2);
  celda.alignment = { wrapText: true, vertical: "middle" };

  if (clase === "titulo") {
    celda.font = { name: "Calibri", size: 22, bold: true, color: { argb: AUB } };
    fila.height = 34;
  } else if (clase === "entrada") {
    celda.font = { size: 11, color: { argb: TINTA_SUAVE } };
    fila.height = 20;
  } else if (clase === "seccion") {
    celda.font = { size: 12, bold: true, color: { argb: AUB } };
    fila.height = 26;
  } else if (clase === "punto") {
    guia.getCell(`B${fila.number}`).value = `•  ${texto}`;
    celda.font = { size: 11 };
    fila.height = 18;
  } else if (clase === "parrafo") {
    celda.font = { size: 11 };
    fila.height = 32;
  } else {
    fila.height = 8;
  }
}

/* ----------------------------------------------------------------- Listas */

// Va antes que la hoja de reportes porque de aquí salen las listas desplegables.
const listas = libro.addWorksheet("Listas", { state: "hidden" });
const claves = Object.keys(LISTAS);
listas.columns = claves.map((clave) => ({ header: clave, width: 20 }));
for (const clave of claves) {
  const columna = claves.indexOf(clave) + 1;
  LISTAS[clave].forEach((valor, i) => {
    listas.getCell(i + 2, columna).value = valor;
  });
}

function letraDeLista(clave) {
  return listas.getColumn(claves.indexOf(clave) + 1).letter;
}

/* --------------------------------------------------------------- Reportes */

const hoja = libro.addWorksheet("Reportes");
hoja.columns = COLUMNAS.map((c) => ({ header: c.titulo, width: c.ancho }));

const encabezado = hoja.getRow(1);
encabezado.font = { bold: true, color: { argb: PAPEL } };
encabezado.fill = { type: "pattern", pattern: "solid", fgColor: { argb: AUB } };
encabezado.alignment = { vertical: "middle", wrapText: true };
encabezado.height = 30;

hoja.addRow(EJEMPLO_FILA);
const ejemplo = hoja.getRow(2);
ejemplo.font = { italic: true, color: { argb: TINTA_SUAVE } };
ejemplo.height = 46;
for (let c = 1; c <= COLUMNAS.length; c += 1) {
  ejemplo.getCell(c).fill = { type: "pattern", pattern: "solid", fgColor: { argb: EJEMPLO } };
}

// Los folios se numeran solos: nadie tiene que acordarse de cuál sigue.
for (let fila = 3; fila <= RENGLONES; fila += 1) {
  hoja.getCell(fila, 1).value = fila - 1;
}

COLUMNAS.forEach((columna, i) => {
  const letra = hoja.getColumn(i + 1).letter;
  hoja.getColumn(i + 1).alignment = {
    wrapText: Boolean(columna.largo),
    vertical: "top",
  };

  for (let fila = 2; fila <= RENGLONES; fila += 1) {
    const celda = hoja.getCell(fila, i + 1);
    celda.border = {
      bottom: { style: "hair", color: { argb: LINEA } },
      right: { style: "hair", color: { argb: LINEA } },
    };

    if (columna.equipo && fila > 2) {
      celda.fill = { type: "pattern", pattern: "solid", fgColor: { argb: EQUIPO } };
    }

    if (columna.lista) {
      celda.dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`Listas!$${letraDeLista(columna.lista)}$2:$${letraDeLista(columna.lista)}$${
          LISTAS[columna.lista].length + 1
        }`],
      };
    }
  }
});

hoja.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNAS.length } };
hoja.views = [{ state: "frozen", xSplit: 3, ySplit: 1 }];

const destino = resolve(process.argv[2] ?? "discucharlas-UAT.xlsx");
await libro.xlsx.writeFile(destino);
console.log(destino);
