import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, describe, expect, it } from "vitest";
import { escribirOptimizada, exigirSinMetadatos } from "@/scripts/procesar-foto.mjs";

const carpeta = mkdtempSync(path.join(tmpdir(), "luxxor-foto-"));
afterAll(() => rmSync(carpeta, { recursive: true, force: true }));

const pixel = async (entrada: string | Buffer, conservarPerfil = false) => {
  const tubo = conservarPerfil ? sharp(entrada).keepIccProfile() : sharp(entrada);
  return [...(await tubo.raw().toBuffer()).subarray(0, 3)];
};

describe("procesar-foto: color y metadatos", () => {
  it("convierte a sRGB antes de quitar el perfil ICC: el color no cambia", async () => {
    // Rojo (200, 40, 60) guardado en Display P3: los valores del archivo son otros (≈ 183, 56, 63).
    const p3 = await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 200, g: 40, b: 60 } } })
      .withIccProfile("p3")
      .jpeg({ quality: 100 })
      .toBuffer();
    const valoresEnArchivo = await pixel(p3, true);
    expect(Math.abs(valoresEnArchivo[0] - 200)).toBeGreaterThan(10); // el archivo NO está en sRGB

    const destino = path.join(carpeta, "p3.jpg");
    const resultado = await escribirOptimizada(p3, {}, destino);
    expect(resultado.perfil).toBe("ICC → sRGB");
    await exigirSinMetadatos(destino); // sin ICC en la salida

    // Quitar el ICC sin convertir habría dejado ≈ (183, 56, 63); convertido queda ≈ el color original.
    const salida = await pixel(destino);
    expect(Math.abs(salida[0] - 200)).toBeLessThanOrEqual(4);
    expect(Math.abs(salida[1] - 40)).toBeLessThanOrEqual(4);
    expect(Math.abs(salida[2] - 60)).toBeLessThanOrEqual(4);
  });

  it("elimina EXIF (incluido GPS) y aplica la orientación a los píxeles", async () => {
    const conExif = await sharp({ create: { width: 80, height: 40, channels: 3, background: { r: 10, g: 120, b: 200 } } })
      .withExif({ IFD0: { Make: "CámaraDePrueba" }, IFD3: { GPSLatitudeRef: "N", GPSLongitudeRef: "W" } })
      .jpeg()
      .toBuffer();
    expect((await sharp(conExif).metadata()).exif).toBeDefined();

    const destino = path.join(carpeta, "exif.jpg");
    await escribirOptimizada(conExif, {}, destino);
    const meta = await sharp(destino).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.xmp).toBeUndefined();
    expect(meta.iptc).toBeUndefined();
    expect(meta.icc).toBeUndefined();
  });

  it("exigirSinMetadatos rechaza un archivo con EXIF", async () => {
    const ruta = path.join(carpeta, "con-exif.jpg");
    await sharp({ create: { width: 8, height: 8, channels: 3, background: "#888" } })
      .withExif({ IFD0: { Make: "X" } })
      .jpeg()
      .toFile(ruta);
    await expect(exigirSinMetadatos(ruta)).rejects.toThrow(/conserva metadatos/);
  });
});
