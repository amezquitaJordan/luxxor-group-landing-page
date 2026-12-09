import { describe, expect, it, vi } from "vitest";
import { decidirModo, evaluarFotogramas, leerSenales, programarEnInactividad } from "@/lib/lienzo/decision";

describe("decidirModo", () => {
  it("movimiento reducido: respaldo", () => {
    expect(decidirModo({ reducedMotion: true })).toEqual({ modo: "respaldo", motivo: "movimiento-reducido" });
  });
  it("ahorro de datos y conexión lenta: respaldo", () => {
    expect(decidirModo({ reducedMotion: false, saveData: true })).toMatchObject({ motivo: "ahorro-de-datos" });
    expect(decidirModo({ reducedMotion: false, effectiveType: "3g" })).toMatchObject({ motivo: "conexion-lenta" });
  });
  it("memoria o núcleos bajos conocidos: respaldo", () => {
    expect(decidirModo({ reducedMotion: false, deviceMemory: 2 })).toMatchObject({ motivo: "memoria-baja" });
    expect(decidirModo({ reducedMotion: false, hardwareConcurrency: 2 })).toMatchObject({ motivo: "pocos-nucleos" });
  });
  it("señales ausentes son «desconocido», no gama baja: se monta con sombras", () => {
    expect(decidirModo({ reducedMotion: false })).toEqual({ modo: "3d", sinSombras: false });
    expect(decidirModo({ reducedMotion: false, deviceMemory: undefined, hardwareConcurrency: undefined })).toEqual({ modo: "3d", sinSombras: false });
  });
  it("gama media-baja conocida: se monta sin sombras", () => {
    expect(decidirModo({ reducedMotion: false, deviceMemory: 4 })).toEqual({ modo: "3d", sinSombras: true });
    expect(decidirModo({ reducedMotion: false, hardwareConcurrency: 4 })).toEqual({ modo: "3d", sinSombras: true });
  });
  it("equipo potente con 4g: 3D con sombras", () => {
    expect(decidirModo({ reducedMotion: false, effectiveType: "4g", deviceMemory: 8, hardwareConcurrency: 8 })).toEqual({ modo: "3d", sinSombras: false });
  });
});

describe("leerSenales", () => {
  it("sin APIs, todo queda desconocido", () => {
    const s = leerSenales({ navigator: {} as Navigator });
    expect(s).toEqual({ reducedMotion: false, saveData: undefined, effectiveType: undefined, deviceMemory: undefined, hardwareConcurrency: undefined });
  });
});

describe("evaluarFotogramas", () => {
  it("60 fps pasa; 15 fps no; sin datos no descarta", () => {
    expect(evaluarFotogramas(Array(40).fill(16.7))).toBe(false);
    expect(evaluarFotogramas(Array(40).fill(66))).toBe(true);
    expect(evaluarFotogramas([])).toBe(false);
  });
});

describe("programarEnInactividad", () => {
  it("usa setTimeout si no hay requestIdleCallback, y se puede cancelar", () => {
    vi.useFakeTimers();
    const tarea = vi.fn();
    const cancelar = programarEnInactividad(tarea);
    cancelar();
    vi.advanceTimersByTime(1000);
    expect(tarea).not.toHaveBeenCalled();
    programarEnInactividad(tarea);
    vi.advanceTimersByTime(1000);
    expect(tarea).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
