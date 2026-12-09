import { describe, expect, it } from "vitest";
import { DURACION, FASES, PISOS, PISOS_QUE_EXCEDEN, estadoEn, excedeLimite, vueltaDe } from "@/lib/estructura/escena-sismo";

describe("guion del hero (22 s)", () => {
  it("las fases son contiguas y cubren 0–22 s", () => {
    expect(FASES[0].inicio).toBe(0);
    for (let i = 1; i < FASES.length; i += 1) expect(FASES[i].inicio).toBe(FASES[i - 1].fin);
    expect(FASES.at(-1)!.fin).toBe(DURACION);
  });

  it("sin reforzar exceden exactamente los pisos 1 a 3", () => {
    expect(PISOS_QUE_EXCEDEN).toEqual([1, 2, 3]);
    expect(PISOS).toBe(8);
  });

  it("0–3 s: reposo, sin movimiento ni rojo", () => {
    const e = estadoEn(1);
    expect(e.fase).toBe(0);
    expect(e.amplitud).toBe(0);
    expect(e.excede.some(Boolean)).toBe(false);
  });

  it("en la fase 2 los pisos 1–3 se ponen en rojo y los demás no", () => {
    const e = estadoEn(7);
    expect(e.fase).toBe(1);
    expect(e.excede.slice(0, 3)).toEqual([true, true, true]);
    expect(e.excede.slice(3).some(Boolean)).toBe(false);
  });

  it("el refuerzo se arma en la fase 3 y queda completo al final", () => {
    expect(estadoEn(9).riostras.every((r) => r === 0)).toBe(true);
    expect(estadoEn(12.99).riostras.every((r) => r > 0.99)).toBe(true);
    expect(estadoEn(14).riostras.every((r) => r === 1)).toBe(true);
  });

  it("fase 4: el mismo sismo, ya con todos los pisos dentro del límite y menos movimiento", () => {
    const sin = estadoEn(5).amplitud;
    const con = estadoEn(16).amplitud;
    expect(con).toBeGreaterThan(0);
    expect(con).toBeLessThan(sin * 0.5);
    expect(estadoEn(16).excede.some(Boolean)).toBe(false);
    for (let p = 1; p <= PISOS; p += 1) expect(excedeLimite(p, 0.4)).toBe(false);
  });

  it("el estado es periódico: t y t+22 dan lo mismo", () => {
    expect(estadoEn(5.3).amplitud).toBeCloseTo(estadoEn(5.3 + DURACION).amplitud, 9);
  });

  it("cuenta vueltas", () => {
    expect(vueltaDe(0).vuelta).toBe(0);
    expect(vueltaDe(DURACION * 2 + 1)).toEqual({ vuelta: 2, t: 1 });
  });
});
