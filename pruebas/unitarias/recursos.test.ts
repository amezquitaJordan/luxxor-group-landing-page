import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { galeria } from "@/contenido/galeria";
import { landing } from "@/contenido/landing";
import { MARCADOR_PESO, conPeso, etiquetaPeso } from "@/lib/archivos";
import { fotos as contenidoFotos } from "@/contenido/fotos";
import { DESTINO_FOTOS, DESTINO_PDF, FOTOS_EXCLUIDAS, LIMITES, fotos, fotosPdf, pdfs, todasLasFotos } from "@/scripts/fotos.config.mjs";

const raiz = path.resolve(import.meta.dirname, "..", "..");

describe("tabla de fotos (scripts/fotos.config.mjs)", () => {
  it("la foto 28 está excluida y no aparece en la tabla", () => {
    expect(FOTOS_EXCLUIDAS).toContain("28.jpeg");
    expect(fotos.map((f) => f.origen)).not.toContain("28.jpeg");
  });

  it("las 29 fotos del zip están clasificadas: 16 en la tabla y 13 excluidas, sin solaparse", () => {
    const enTabla = fotos.map((f) => f.origen);
    expect(enTabla).toHaveLength(16);
    expect(FOTOS_EXCLUIDAS).toHaveLength(13);
    expect(enTabla.filter((origen) => FOTOS_EXCLUIDAS.includes(origen))).toEqual([]);
    const todas = Array.from({ length: 29 }, (_, i) => `${i + 1}.jpeg`);
    expect([...enTabla, ...FOTOS_EXCLUIDAS].sort()).toEqual([...todas].sort());
  });

  it("la 17 es el logo (no una foto) y está excluida; las 9 fotos del PDF están en la tabla", () => {
    expect(FOTOS_EXCLUIDAS).toContain("17.jpeg");
    expect(fotosPdf).toHaveLength(9);
  });

  it("ningún nombre de archivo ni texto alternativo nombra a un cliente", () => {
    const prohibidas = /interpl[aá]sticos|super\s*farma|farmatodo|yumbo/i;
    for (const foto of todasLasFotos) expect(foto.destino).not.toMatch(prohibidas);
    for (const foto of Object.values(contenidoFotos)) expect(foto.alt).not.toMatch(prohibidas);
  });

  it("las fotos 5, 6 y 7 recortan la franja de la fecha (≥ 90 px abajo)", () => {
    // Alto del original: 5 → 1600 px, 6 y 7 → 1200 px.
    const altoOriginal: Record<string, number> = { "5.jpeg": 1600, "6.jpeg": 1200, "7.jpeg": 1200 };
    for (const [origen, alto] of Object.entries(altoOriginal)) {
      const foto = fotos.find((f) => f.origen === origen);
      const quitadoAbajo = foto?.recorte ? alto - (foto.recorte.arriba + foto.recorte.alto) : (foto?.recorteInferior ?? 0);
      expect(quitadoAbajo, origen).toBeGreaterThanOrEqual(90);
    }
  });

  it("solo se publican fotos de nivel A, B o C (C: recortadas, 21 y 24)", () => {
    for (const foto of todasLasFotos.filter((f) => f.publicar)) expect(["A", "B", "C"]).toContain(foto.nivel);
    for (const foto of todasLasFotos.filter((f) => f.nivel === "C" && f.publicar)) expect("recorte" in foto).toBe(true);
  });

  it("los PDF son las versiones corregidas", () => {
    for (const pdf of pdfs) expect(pdf.origen).toMatch(/^pdf-corregidos\//);
  });
});

describe("salidas del script", () => {
  it("activos/fotos contiene exactamente las fotos publicadas", () => {
    const esperadas = todasLasFotos.filter((f) => f.publicar).map((f) => f.destino).sort();
    expect(readdirSync(path.join(raiz, DESTINO_FOTOS)).sort()).toEqual(esperadas);
  });

  it("cada foto mide ≤ 1600 px de lado y pesa ≤ 400 KB", async () => {
    for (const foto of todasLasFotos.filter((f) => f.publicar)) {
      const ruta = path.join(raiz, DESTINO_FOTOS, foto.destino);
      const { width = 0, height = 0, format } = await sharp(ruta).metadata();
      expect(format).toBe("jpeg");
      expect(Math.max(width, height)).toBeLessThanOrEqual(LIMITES.ladoMaximo);
      expect(statSync(ruta).size).toBeLessThanOrEqual(LIMITES.pesoMaximo);
    }
  });

  it("ninguna foto publicada conserva metadatos (EXIF, GPS, fecha, cámara, XMP, IPTC, ICC)", async () => {
    for (const foto of todasLasFotos.filter((f) => f.publicar)) {
      const ruta = path.join(raiz, DESTINO_FOTOS, foto.destino);
      const meta = await sharp(ruta).metadata();
      expect(meta.exif, `${foto.destino}: exif`).toBeUndefined();
      expect(meta.xmp, `${foto.destino}: xmp`).toBeUndefined();
      expect(meta.iptc, `${foto.destino}: iptc`).toBeUndefined();
      expect(meta.icc, `${foto.destino}: icc`).toBeUndefined();
      // Comprobación independiente de sharp: ningún segmento APP1 (EXIF/XMP) ni APP13 (IPTC) en el JPEG.
      const bytes = readFileSync(ruta);
      const texto = bytes.toString("latin1");
      expect(texto, `${foto.destino}: Exif`).not.toContain("Exif\0\0");
      expect(texto, `${foto.destino}: XMP`).not.toContain("http://ns.adobe.com/xap/1.0/");
    }
  });

  it("el peso de cada PDF se calcula del archivo (no está escrito a mano)", () => {
    const porId = { portafolio: "luxxor-portafolio-2026.pdf", tarjeta: "luxxor-tarjeta.pdf" } as const;
    for (const archivo of landing.descargas.archivos) {
      const ruta = path.join(raiz, DESTINO_PDF, porId[archivo.id]);
      expect(existsSync(ruta)).toBe(true);
      // El texto no lleva el peso escrito: lleva el marcador y se calcula del archivo.
      expect(archivo.detalle.endsWith(MARCADOR_PESO)).toBe(true);
      expect(conPeso(archivo.detalle, `/descargas/${porId[archivo.id]}`).endsWith(etiquetaPeso(statSync(ruta).size))).toBe(true);
    }
  });
});

describe("fotos 18 y 19 (locales de Super Farma)", () => {
  const foto18 = fotos.find((f) => f.origen === "18.jpeg")!;
  const foto19 = fotos.find((f) => f.origen === "19.jpeg")!;

  it("la 18 se publica (autorizada por el dueño), recortada y con motivo", () => {
    expect(foto18.publicar).toBe(true);
    expect(foto18.recorte).toBeDefined();
    expect(foto18.motivoRecorte).toMatch(/letrero colgante/);
    expect(readdirSync(path.join(raiz, DESTINO_FOTOS))).toContain(foto18.destino);
  });

  it("solo la usa la tarjeta «Espacios comerciales»: no está en la galería ni en las obras", () => {
    const base = path.parse(foto18.destino).name; // complementario-local-comercial
    const fotosTs = readFileSync(path.join(raiz, "contenido", "fotos.ts"), "utf8");
    expect(fotosTs.split(base).length - 1).toBe(1); // una sola importación
    expect((galeria.map((f) => f.foto) as string[]).includes("localComercial")).toBe(false);
  });

  it("la 19 no se publica (marcas de terceros en primer plano) y las excluidas siguen fuera", () => {
    expect(foto19.publicar).toBe(false);
    expect(readdirSync(path.join(raiz, DESTINO_FOTOS))).not.toContain(foto19.destino);
    for (const excluida of FOTOS_EXCLUIDAS) expect(fotos.some((f) => f.origen === excluida)).toBe(false);
  });
});
