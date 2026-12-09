/**
 * Proceso común de toda foto publicada: recorte, tamaño máximo, conversión a sRGB y JPEG sin metadatos.
 * Lo usan scripts/optimizar-fotos.mjs y las pruebas unitarias.
 */
import path from "node:path";
import sharp from "sharp";
import { LIMITES } from "./fotos.config.mjs";

export const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

/** Falla si el archivo conserva cualquier metadato (EXIF/GPS, XMP, IPTC, perfil ICC). */
export async function exigirSinMetadatos(ruta) {
  const m = await sharp(ruta).metadata();
  const presentes = ["exif", "xmp", "iptc", "icc", "tifftagPhotoshop"].filter((campo) => m[campo]);
  if (presentes.length > 0) throw new Error(`${path.basename(ruta)} conserva metadatos (${presentes.join(", ")}).`);
}

/**
 * Escribe la foto optimizada.
 *
 * Color: si la fuente trae un perfil ICC distinto de sRGB, `toColourspace("srgb")` convierte los píxeles
 * a sRGB ANTES de descartar el perfil; así quitar el ICC no cambia los colores (lo comprueba
 * pruebas/unitarias/procesar-foto.test.ts con una imagen Display P3). Si la fuente no trae perfil
 * (las fotos del zip, y los JPEG del PDF, cuyo perfil es sRGB de Skia), se asume sRGB.
 *
 * @param {string | Buffer} entrada
 * @param {{ recorte?: { izquierda: number; arriba: number; ancho: number; alto: number }; recorteInferior?: number }} foto
 * @param {string} destino
 */
export async function escribirOptimizada(entrada, foto, destino) {
  const meta = await sharp(entrada).metadata();
  // Calidad 80; si el resultado supera el límite se baja de 5 en 5 hasta 60.
  for (let calidad = 80; calidad >= 60; calidad -= 5) {
    // rotate(): aplica la orientación EXIF a los píxeles ANTES de descartar los metadatos.
    let tubo = sharp(entrada).rotate();
    if (foto.recorte) {
      const { izquierda, arriba, ancho, alto } = foto.recorte;
      tubo = tubo.extract({ left: izquierda, top: arriba, width: ancho, height: alto });
    } else if (foto.recorteInferior) {
      tubo = tubo.extract({ left: 0, top: 0, width: meta.width, height: meta.height - foto.recorteInferior });
    }
    // Sin .withMetadata()/.keepMetadata()/.keepIccProfile(): no se copia EXIF, XMP, IPTC ni ICC a la salida.
    const info = await tubo
      .resize({ width: LIMITES.ladoMaximo, height: LIMITES.ladoMaximo, fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb")
      .jpeg({ quality: calidad, mozjpeg: true, progressive: true })
      .toFile(destino);
    if (info.size <= LIMITES.pesoMaximo) {
      await exigirSinMetadatos(destino);
      return {
        entrada: `${meta.width}×${meta.height}`,
        salida: `${info.width}×${info.height}`,
        peso: info.size,
        calidad,
        perfil: meta.icc ? "ICC → sRGB" : "sin perfil (sRGB)",
      };
    }
  }
  throw new Error(`${path.basename(destino)} supera ${kb(LIMITES.pesoMaximo)} incluso con calidad 60.`);
}
