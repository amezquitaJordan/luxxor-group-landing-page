#!/usr/bin/env node
/**
 * Optimiza las fotos del cliente y copia los PDF corregidos.
 *
 *   $env:RECURSOS_LUXXOR = "C:\ruta\a\recursos"; npm run fotos          (o --recursos "<ruta>")
 *
 * Lee los originales FUERA del repo y escribe solo lo optimizado:
 *   activos/fotos/*.jpg   JPEG mozjpeg progresivo, sRGB, SIN metadatos, lado ≤ 1600 px, ≤ 400 KB
 *   public/descargas/*.pdf  solo si no existen o son idénticos; si difieren, avisa y NO los pisa
 *                           (usar --sobrescribir-pdf para reemplazarlos a propósito)
 * next/image sirve después las variantes AVIF/WebP. El script es idempotente.
 *
 * Privacidad: son fotos de obras de clientes. Ninguna salida conserva EXIF, GPS, fecha ni cámara;
 * el script lo comprueba en cada archivo escrito y falla si encuentra metadatos.
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { escribirOptimizada, kb } from "./procesar-foto.mjs";
import { imagenPorDimensiones, imagenesJpegDelPdf } from "./extraer-imagenes-pdf.mjs";
import {
  DESTINO_FOTOS,
  DESTINO_PDF,
  FOTOS_EXCLUIDAS,
  PDF_FOTOS,
  VARIABLE_RECURSOS,
  fotos,
  fotosPdf,
  pdfs,
  todasLasFotos,
} from "./fotos.config.mjs";

const raiz = path.resolve(import.meta.dirname, "..");
const sha256 = async (ruta) => createHash("sha256").update(await readFile(ruta)).digest("hex");

async function existe(ruta) {
  return stat(ruta).then(() => true, () => false);
}

async function rutaRecursos() {
  const indice = process.argv.indexOf("--recursos");
  const ruta = indice > -1 ? process.argv[indice + 1] : process.env[VARIABLE_RECURSOS];
  if (!ruta) {
    throw new Error(
      `Falta la carpeta de recursos del cliente (fotos 1–29.jpeg y pdf-corregidos/).\n` +
        `Defina la variable de entorno ${VARIABLE_RECURSOS} o pase --recursos "<ruta>".\n` +
        `  PowerShell:  $env:${VARIABLE_RECURSOS} = "C:\\ruta\\a\\recursos"; npm run fotos`,
    );
  }
  const absoluta = path.resolve(ruta);
  if (!(await existe(absoluta))) throw new Error(`${VARIABLE_RECURSOS}: la carpeta no existe: ${absoluta}`);
  return absoluta;
}

function descripcionRecorte(foto) {
  if (foto.recorte) return `${foto.recorte.ancho}×${foto.recorte.alto} desde (${foto.recorte.izquierda}, ${foto.recorte.arriba})`;
  if (foto.recorteInferior) return `−${foto.recorteInferior} px abajo`;
  return "—";
}

async function copiarPdf(recursos, pdf) {
  const origen = path.join(recursos, pdf.origen);
  const destino = path.join(raiz, DESTINO_PDF, pdf.destino);
  if (!(await existe(origen))) throw new Error(`No se encuentra ${pdf.origen} en ${recursos}.`);
  const fila = { archivo: pdf.destino, origen: pdf.origen, nivel: "PDF", entrada: "—", salida: "—", recorte: "—", calidad: "—" };
  if (!(await existe(destino))) {
    await copyFile(origen, destino);
    return { ...fila, peso: `${((await stat(destino)).size / 1e6).toFixed(2)} MB`, estado: "copiado (no existía)" };
  }
  if ((await sha256(origen)) === (await sha256(destino))) {
    return { ...fila, peso: `${((await stat(destino)).size / 1e6).toFixed(2)} MB`, estado: "sin cambios (idéntico)" };
  }
  if (process.argv.includes("--sobrescribir-pdf")) {
    await copyFile(origen, destino);
    return { ...fila, peso: `${((await stat(destino)).size / 1e6).toFixed(2)} MB`, estado: "REEMPLAZADO (--sobrescribir-pdf)" };
  }
  console.warn(
    `AVISO: ${DESTINO_PDF}/${pdf.destino} difiere de ${pdf.origen}.\n` +
      `       No se tocó. Para reemplazarlo a propósito: npm run fotos -- --sobrescribir-pdf`,
  );
  return { ...fila, peso: `${((await stat(destino)).size / 1e6).toFixed(2)} MB`, estado: "DIFIERE: no se tocó" };
}

async function main() {
  const recursos = await rutaRecursos();
  await mkdir(path.join(raiz, DESTINO_FOTOS), { recursive: true });
  await mkdir(path.join(raiz, DESTINO_PDF), { recursive: true });

  // Limpia salidas que ya no están en la tabla (p. ej., una foto que pasa a publicar: false).
  // Solo toca activos/fotos, nunca public/.
  const esperadas = new Set(todasLasFotos.filter((f) => f.publicar).map((f) => f.destino));
  for (const archivo of await readdir(path.join(raiz, DESTINO_FOTOS))) {
    if (!esperadas.has(archivo)) await rm(path.join(raiz, DESTINO_FOTOS, archivo));
  }

  const filas = [];
  for (const foto of fotos.filter((f) => f.publicar)) {
    if (FOTOS_EXCLUIDAS.includes(foto.origen)) throw new Error(`${foto.origen} está excluida y no puede publicarse.`);
    const origen = path.join(recursos, foto.origen);
    if (!(await existe(origen))) throw new Error(`No se encuentra ${foto.origen} en ${recursos}.`);
    const r = await escribirOptimizada(origen, foto, path.join(raiz, DESTINO_FOTOS, foto.destino));
    filas.push({ archivo: foto.destino, origen: foto.origen, nivel: foto.nivel, ...r, recorte: descripcionRecorte(foto), peso: kb(r.peso) });
  }

  // Fotos que solo existen dentro del portafolio PDF.
  if (fotosPdf.some((f) => f.publicar)) {
    const rutaPdf = path.join(recursos, PDF_FOTOS);
    if (!(await existe(rutaPdf))) throw new Error(`No se encuentra ${PDF_FOTOS} en ${recursos}.`);
    const imagenes = await imagenesJpegDelPdf(rutaPdf);
    for (const foto of fotosPdf.filter((f) => f.publicar)) {
      const { jpeg, objeto } = imagenPorDimensiones(imagenes, foto.ancho, foto.alto);
      const r = await escribirOptimizada(jpeg, foto, path.join(raiz, DESTINO_FOTOS, foto.destino));
      filas.push({ archivo: foto.destino, origen: `PDF obj ${objeto}`, nivel: foto.nivel, ...r, recorte: descripcionRecorte(foto), peso: kb(r.peso) });
    }
  }

  for (const pdf of pdfs) filas.push(await copiarPdf(recursos, pdf));
  console.table(filas);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
