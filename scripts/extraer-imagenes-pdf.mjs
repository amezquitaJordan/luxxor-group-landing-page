/**
 * Extrae imágenes JPEG (filtro DCTDecode) incrustadas en un PDF, sin dependencias.
 * Solo sirve para las fotos del portafolio, que el PDF guarda como JPEG sin transformar:
 * los bytes del flujo ya son un archivo .jpg completo.
 */
import { readFile } from "node:fs/promises";

/**
 * @param {string} rutaPdf
 * @returns {Promise<{ objeto: number; ancho: number; alto: number; jpeg: Buffer }[]>}
 */
export async function imagenesJpegDelPdf(rutaPdf) {
  const bytes = await readFile(rutaPdf);
  // latin1 conserva 1 carácter = 1 byte, así los índices del texto sirven sobre el Buffer.
  const texto = bytes.toString("latin1");
  const resultado = [];
  const patron = /(\d+) 0 obj\s*<<(.*?)>>\s*stream\r?\n/gs;
  for (const coincidencia of texto.matchAll(patron)) {
    const diccionario = coincidencia[2];
    if (!/\/Subtype\s*\/Image/.test(diccionario) || !/\/DCTDecode/.test(diccionario)) continue;
    const ancho = Number(/\/Width (\d+)/.exec(diccionario)?.[1]);
    const alto = Number(/\/Height (\d+)/.exec(diccionario)?.[1]);
    const largo = Number(/\/Length (\d+)(?! 0 R)/.exec(diccionario)?.[1]);
    if (!ancho || !alto || !largo) continue;
    const inicio = coincidencia.index + coincidencia[0].length;
    const jpeg = bytes.subarray(inicio, inicio + largo);
    // Todo JPEG empieza por FFD8 y termina en FFD9.
    if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8 || jpeg[jpeg.length - 2] !== 0xff || jpeg[jpeg.length - 1] !== 0xd9) continue;
    resultado.push({ objeto: Number(coincidencia[1]), ancho, alto, jpeg });
  }
  return resultado;
}

/** Busca la imagen por sus dimensiones; falla si no hay exactamente una (evita publicar otra foto). */
export function imagenPorDimensiones(imagenes, ancho, alto) {
  const candidatas = imagenes.filter((imagen) => imagen.ancho === ancho && imagen.alto === alto);
  if (candidatas.length !== 1) {
    throw new Error(`Se esperaba 1 imagen de ${ancho}×${alto} en el PDF y hay ${candidatas.length}.`);
  }
  return candidatas[0];
}
