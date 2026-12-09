/*
 * Peso de los archivos descargables, calculado del archivo real (nunca escrito a mano).
 * Solo para componentes de servidor y pruebas: usa el sistema de archivos de Node.
 */
import { statSync } from "node:fs";
import path from "node:path";

/** Marcador que los textos de contenido/ usan donde va el peso del archivo. */
export const MARCADOR_PESO = "{peso}";

/** Bytes → «2,0 MB» (MB decimales, coma decimal). */
export function etiquetaPeso(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1).replace(".", ",")} MB`;
}

/** Peso de un archivo servido desde public/ (ruta pública, p. ej. «/descargas/x.pdf»). */
export function pesoArchivoPublico(rutaPublica: string): string {
  const { size } = statSync(path.join(process.cwd(), "public", rutaPublica));
  return etiquetaPeso(size);
}

/** Sustituye el marcador {peso} del texto por el peso real del archivo. */
export function conPeso(texto: string, rutaPublica: string): string {
  return texto.replace(MARCADOR_PESO, pesoArchivoPublico(rutaPublica));
}
