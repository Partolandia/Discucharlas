/**
 * Captura varias pantallas de un jalón entrando como administradora.
 *
 *   node scripts/capturar-rutas.mjs <nombre> <ruta> [ruta...]
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";

for (const linea of readFileSync(".env.local", "utf8").split("\n")) {
  const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const base = process.env.CAPTURA_BASE ?? "http://localhost:3005";
const [nombre, ...rutas] = process.argv.slice(2);
const salida = resolve(".prototipo/app");
mkdirSync(salida, { recursive: true });

const navegador = await chromium.launch();
const pagina = await navegador.newPage({
  viewport: { width: 430, height: 932 },
  deviceScaleFactor: 2,
});

await pagina.goto(`${base}/entrar`, { waitUntil: "networkidle" });
await pagina.fill('input[name="email"]', process.env.CAPTURA_CORREO ?? "ana@discucharlas.local");
await pagina.fill('input[name="password"]', process.env.CAPTURA_CLAVE ?? "discucharlas123");
await pagina.click('button[type="submit"]');
await pagina.waitForTimeout(5000);

for (const ruta of rutas) {
  await pagina.goto(`${base}${ruta}`, { waitUntil: "networkidle" });
  await pagina.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await pagina.waitForTimeout(600);
  const archivo = join(salida, `${nombre}-${ruta.replace(/[^a-z0-9]+/gi, "-") || "raiz"}.png`);
  await pagina.locator(".phone > .page").first().screenshot({ path: archivo });
  console.log(archivo);
}

await navegador.close();
