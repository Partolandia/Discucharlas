/**
 * Captura la ficha de una Discucharla entrando como administradora, para
 * revisar los cambios de diseño sin tener que navegar a mano.
 *
 *   node scripts/capturar-ficha.mjs [base] [nombre]
 */
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";

for (const linea of readFileSync(".env.local", "utf8").split("\n")) {
  const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const base = process.argv[2] ?? "http://localhost:3005";
const nombre = process.argv[3] ?? "ficha";
const correo = process.env.CAPTURA_CORREO ?? "ana@discucharlas.local";
const clave = process.env.CAPTURA_CLAVE ?? "discucharlas123";

const salida = resolve(".prototipo/app");
mkdirSync(salida, { recursive: true });

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);
const { data: sesion } = await db
  .from("sessions")
  .select("id")
  .eq("status", "upcoming")
  .maybeSingle();
if (!sesion) throw new Error("No hay Discucharla próxima que capturar.");

const navegador = await chromium.launch();
const pagina = await navegador.newPage({
  viewport: { width: 430, height: 932 },
  deviceScaleFactor: 3,
});
pagina.on("pageerror", (e) => console.log(`  ! ${String(e).split("\n")[0]}`));

await pagina.goto(`${base}/entrar`, { waitUntil: "networkidle" });
await pagina.fill('input[name="email"]', correo);
await pagina.fill('input[name="password"]', clave);
await pagina.click('button[type="submit"]');
await pagina.waitForTimeout(5000);
if (new URL(pagina.url()).pathname.startsWith("/entrar")) {
  console.log((await pagina.innerText("body")).slice(0, 400));
  await navegador.close();
  process.exit(1);
}

await pagina.goto(`${base}/discucharla/${sesion.id}`, { waitUntil: "networkidle" });
await pagina.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await pagina.waitForTimeout(600);

const marco = pagina.locator(".phone > .page").first();
await marco.screenshot({ path: join(salida, `${nombre}.png`) });
console.log(join(salida, `${nombre}.png`));

for (const [etiqueta, selector] of [
  ["rsvp", ".session-card-rsvp"],
  ["mesa", ".session-card-bring"],
  ["resumen", ".session-card-summary"],
]) {
  const trozo = pagina.locator(selector);
  if (!(await trozo.count())) continue;
  await trozo.scrollIntoViewIfNeeded();
  await pagina.waitForTimeout(200);
  await trozo.screenshot({ path: join(salida, `${nombre}-${etiqueta}.png`) });
  console.log(join(salida, `${nombre}-${etiqueta}.png`));
}

const consola = pagina.locator("#sessionAdminTools");
if (await consola.count()) {
  await consola.evaluate((el) => el.setAttribute("open", ""));
  await pagina.waitForTimeout(300);
  await consola.screenshot({ path: join(salida, `${nombre}-admin.png`) });
  console.log(join(salida, `${nombre}-admin.png`));
}

await pagina.goto(`${base}/nuestras-discucharlas`, { waitUntil: "networkidle" });
await pagina.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await pagina.waitForTimeout(500);
await marco.screenshot({ path: join(salida, `${nombre}-historial.png`) });
console.log(join(salida, `${nombre}-historial.png`));

await pagina.goto(`${base}/admin/discucharlas?proxima=1`, { waitUntil: "networkidle" });
await pagina.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await pagina.waitForTimeout(500);
const relevo = pagina.locator(".create-relevo");
if (await relevo.count()) {
  await relevo.scrollIntoViewIfNeeded();
  await pagina.waitForTimeout(200);
  await relevo.screenshot({ path: join(salida, `${nombre}-relevo.png`) });
  console.log(join(salida, `${nombre}-relevo.png`));
}

await navegador.close();
