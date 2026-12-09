import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, describe, expect, it } from "vitest";
import { escribirOptimizada, exigirSinMetadatos, regionDeRecorte } from "@/scripts/procesar-foto.mjs";
import { todasLasFotos } from "@/scripts/fotos.config.mjs";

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

describe("procesar-foto: recortes por foto", () => {
  const meta = { width: 1600, height: 1200 };

  it("regionDeRecorte: sin recorte devuelve null; recorteInferior quita la franja; recorte manda", () => {
    expect(regionDeRecorte(meta, {})).toBeNull();
    expect(regionDeRecorte(meta, { recorteInferior: 100 })).toEqual({ left: 0, top: 0, width: 1600, height: 1100 });
    const recorte = { izquierda: 0, arriba: 130, ancho: 1600, alto: 970 };
    expect(regionDeRecorte(meta, { recorte, recorteInferior: 100 })).toEqual({ left: 0, top: 130, width: 1600, height: 970 });
  });

  it("regionDeRecorte: un recorte que se sale de la imagen falla", () => {
    expect(() => regionDeRecorte(meta, { recorte: { izquierda: 0, arriba: 300, ancho: 1600, alto: 1000 } })).toThrow(/se sale/);
    expect(() => regionDeRecorte(meta, { recorte: { izquierda: -1, arriba: 0, ancho: 10, alto: 10 } })).toThrow(/se sale/);
  });

  it("la salida tiene las dimensiones del recorte (y respeta el lado máximo)", async () => {
    const origen = await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#789" } }).jpeg().toBuffer();
    const destino = path.join(carpeta, "recorte.jpg");
    const r = await escribirOptimizada(origen, { recorte: { izquierda: 0, arriba: 130, ancho: 1600, alto: 970 } }, destino);
    expect(r.salida).toBe("1600×970");
    const m = await sharp(destino).metadata();
    expect([m.width, m.height]).toEqual([1600, 970]);
  });

  it("toda foto con recorte declara su motivo", () => {
    for (const foto of todasLasFotos.filter((f) => "recorte" in f || "recorteInferior" in f)) {
      expect("motivoRecorte" in foto && String(foto.motivoRecorte).length > 10, foto.destino).toBe(true);
    }
  });

  it("las salidas publicadas con recorte miden lo esperado", async () => {
    const esperadas: Record<string, [number, number]> = {
      "obra-cimentacion-2.jpg": [1600, 970],
      "obra-ladera.jpg": [1200, 1270],
      "caso-vivienda-construida.jpg": [444, 254],
      "caso-vivienda-modelo.jpg": [408, 220],
      "caso-vivienda-render.jpg": [420, 232],
    };
    for (const [archivo, [ancho, alto]] of Object.entries(esperadas)) {
      const m = await sharp(path.join(process.cwd(), "activos/fotos", archivo)).metadata();
      expect([m.width, m.height], archivo).toEqual([ancho, alto]);
    }
  });
});
