import { describe, expect, it } from "vitest";
import { categoriasGaleria, galeria } from "../../contenido/galeria";
import { fotos } from "../../contenido/fotos";
import { contarCategoria, etiquetaTodas, filtrarGaleria } from "../../lib/galeria";

describe("galería: contenido", () => {
  it("tiene 17 fotos (las del diseño), todas distintas y con foto y texto alternativo", () => {
    expect(galeria).toHaveLength(17);
    expect(new Set(galeria.map((g) => g.foto)).size).toBe(17);
    for (const g of galeria) expect(fotos[g.foto].alt.length, g.foto).toBeGreaterThan(10);
  });

  it("cada foto pertenece a una categoría existente y ninguna categoría queda vacía", () => {
    const ids = categoriasGaleria.map((c) => c.id);
    for (const g of galeria) expect(ids).toContain(g.categoria);
    for (const id of ids) expect(contarCategoria(galeria, id), id).toBeGreaterThan(0);
  });

  it("las cuatro categorías reparten las 17 sin repetir ni perder ninguna", () => {
    const suma = categoriasGaleria.reduce((n, c) => n + filtrarGaleria(galeria, c.id).length, 0);
    expect(suma).toBe(galeria.length);
  });

  it("las filas de escritorio de Figma suman 4 columnas (doble = 2)", () => {
    const columnas = galeria.map((g) => (g.ancho === "doble" ? 2 : 1));
    // Filas: 4, 4, 4, 4, 4 → 20 columnas ocupadas por 17 fotos con 3 dobles.
    expect(columnas.reduce((a, b) => a + b, 0)).toBe(20);
  });

  it("no hay pies de foto: ningún elemento declara texto propio", () => {
    for (const g of galeria) expect(Object.keys(g)).not.toContain("pie");
  });
});

describe("galería: filtros", () => {
  it("«todas» devuelve todo en el mismo orden", () => {
    expect(filtrarGaleria(galeria, "todas").map((g) => g.foto)).toEqual(galeria.map((g) => g.foto));
  });

  it("un filtro devuelve solo su categoría, conservando el orden", () => {
    const r = filtrarGaleria(galeria, "acabados");
    expect(r.every((g) => g.categoria === "acabados")).toBe(true);
    expect(r.map((g) => g.foto)).toEqual(galeria.filter((g) => g.categoria === "acabados").map((g) => g.foto));
  });

  it("no modifica la lista original", () => {
    const antes = galeria.map((g) => g.foto);
    filtrarGaleria(galeria, "estructura-obra");
    expect(galeria.map((g) => g.foto)).toEqual(antes);
  });

  it("los recuentos por categoría se calculan de la lista y suman el total", () => {
    const recuentos = Object.fromEntries(categoriasGaleria.map((c) => [c.id, contarCategoria(galeria, c.id)]));
    expect(Object.values(recuentos).reduce((a, b) => a + b, 0)).toBe(galeria.length);
    for (const c of categoriasGaleria) expect(filtrarGaleria(galeria, c.id)).toHaveLength(recuentos[c.id]);
  });

  it("«casa en ladera terminada» va en «Estructura y obra» (por confirmar con el dueño)", () => {
    expect(galeria.find((g) => g.foto === "casaLaderaTerminada")?.categoria).toBe("estructura-obra");
  });

  it("el contador «Todas · N» se calcula de la lista", () => {
    expect(etiquetaTodas(galeria.length)).toBe("Todas · 17");
    expect(etiquetaTodas(0)).toBe("Todas · 0");
  });
});
