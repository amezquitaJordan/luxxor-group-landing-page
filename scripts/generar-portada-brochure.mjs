/**
 * Genera activos/brochure/portada-brochure.webp: la página 1 del PDF vigente (la que se descarga), tal cual.
 *
 * Uso:  node scripts/generar-portada-brochure.mjs
 *
 * - No modifica el PDF: lo abre en solo lectura y comprueba que su SHA-256 siga siendo el esperado.
 * - pdfjs-dist y @napi-rs/canvas no son dependencias del proyecto: se instalan, con versión fija, en una
 *   carpeta temporal que se borra al terminar (si el sistema lo permite). sharp sí es del proyecto.
 * - Es reproducible: mismas versiones y mismo PDF dan la misma imagen (salvo cambios de sharp/libwebp).
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PDF = path.join(RAIZ, "public", "descargas", "luxxor-portafolio-2026.pdf");
const SALIDA = path.join(RAIZ, "activos", "brochure", "portada-brochure.webp");
const SHA256_ESPERADO = "f682b1d4"; // prefijo del SHA-256 del PDF vigente
const ESCALA = 1.5; // 612×792 pt → 918×1188 px (cubre 380 px a 2×)
const CALIDAD_WEBP = 82;

const bytes = readFileSync(PDF);
const sha = createHash("sha256").update(bytes).digest("hex");
if (!sha.startsWith(SHA256_ESPERADO)) {
  throw new Error(`El PDF cambió (SHA-256 ${sha.slice(0, 16)}…). Revise la portada antes de regenerarla.`);
}

const temporal = mkdtempSync(path.join(tmpdir(), "portada-"));
try {
  execFileSync(
    "npm",
    ["install", "--no-audit", "--no-fund", "--prefix", temporal, "pdfjs-dist@6.5.438", "@napi-rs/canvas@1.2.1"],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  const { getDocument } = await import(pathToFileURL(path.join(temporal, "node_modules/pdfjs-dist/legacy/build/pdf.mjs")).href);
  const { createCanvas } = createRequire(path.join(temporal, "x.cjs"))("@napi-rs/canvas");

  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const pagina = await pdf.getPage(1);
  const vista = pagina.getViewport({ scale: ESCALA });
  const lienzo = createCanvas(Math.round(vista.width), Math.round(vista.height));
  await pagina.render({ canvasContext: lienzo.getContext("2d"), viewport: vista, canvas: lienzo }).promise;

  mkdirSync(path.dirname(SALIDA), { recursive: true });
  const info = await sharp(lienzo.toBuffer("image/png")).webp({ quality: CALIDAD_WEBP }).toFile(SALIDA);
  console.log(`${path.relative(RAIZ, SALIDA)}: ${info.width}×${info.height}, ${(info.size / 1000).toFixed(0)} kB`);
} finally {
  try {
    rmSync(temporal, { recursive: true, force: true });
  } catch {
    // En Windows el módulo nativo cargado no se puede borrar mientras corre: queda en la carpeta temporal del sistema.
  }
}
