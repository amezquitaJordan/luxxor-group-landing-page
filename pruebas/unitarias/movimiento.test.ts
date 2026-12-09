import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { curvas, duraciones } from "@/lib/movimiento";

const css = readFileSync(path.resolve(import.meta.dirname, "..", "..", "app", "globals.css"), "utf8");

describe("tokens de movimiento", () => {
  it("las duraciones de globals.css coinciden con lib/movimiento.ts", () => {
    const leer = (n: string) => Number(new RegExp(String.raw`--duracion-${n}:\s*(\d+)ms`).exec(css)?.[1]);
    expect(leer("estado")).toBe(duraciones.estado);
    expect(leer("panel")).toBe(duraciones.panel);
    expect(leer("revelado")).toBe(duraciones.revelado);
    expect(leer("cifras")).toBe(duraciones.cifras);
  });

  it("las curvas coinciden y no rebotan (Y dentro de [0, 1])", () => {
    for (const [nombre, valores] of Object.entries(curvas)) {
      const re = new RegExp(String.raw`--curva-${nombre}:\s*cubic-bezier\(([^)]*)\)`).exec(css);
      expect(re, nombre).not.toBeNull();
      expect(re![1].split(",").map(Number)).toEqual([...valores]);
      expect(valores[1]).toBeGreaterThanOrEqual(0);
      expect(valores[1]).toBeLessThanOrEqual(1);
      expect(valores[3]).toBeGreaterThanOrEqual(0);
      expect(valores[3]).toBeLessThanOrEqual(1);
    }
  });
});
