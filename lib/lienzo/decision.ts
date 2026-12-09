/**
 * ¿Se descarga y monta el lienzo 3D, o se queda el dibujo de respaldo? La decisión se toma ANTES de
 * descargar el fragmento de three.js, con las señales del navegador. Reglas:
 *  - Un valor AUSENTE es «desconocido», nunca «gama baja»: deviceMemory, hardwareConcurrency y
 *    navigator.connection existen solo en parte de los navegadores (p. ej. no en Safari ni Firefox).
 *  - La señal fiable de equipo lento es el tiempo por fotograma, que se mide después (evaluarFotogramas).
 *  - El servidor entrega siempre el respaldo; esta decisión solo corre en el cliente.
 */

export interface SenalesLienzo {
  reducedMotion: boolean;
  saveData?: boolean;
  /** navigator.connection.effectiveType: "slow-2g" | "2g" | "3g" | "4g". */
  effectiveType?: string;
  /** navigator.deviceMemory (GB, redondeado a potencias de 2). */
  deviceMemory?: number;
  hardwareConcurrency?: number;
}

export type MotivoRespaldo = "movimiento-reducido" | "ahorro-de-datos" | "conexion-lenta" | "memoria-baja" | "pocos-nucleos";

export type DecisionLienzo = { modo: "3d"; sinSombras: boolean } | { modo: "respaldo"; motivo: MotivoRespaldo };

const CONEXIONES_LENTAS = new Set(["slow-2g", "2g", "3g"]);
const esNumero = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x > 0;

export function decidirModo(s: SenalesLienzo): DecisionLienzo {
  if (s.reducedMotion) return { modo: "respaldo", motivo: "movimiento-reducido" };
  if (s.saveData === true) return { modo: "respaldo", motivo: "ahorro-de-datos" };
  if (s.effectiveType !== undefined && CONEXIONES_LENTAS.has(s.effectiveType)) return { modo: "respaldo", motivo: "conexion-lenta" };
  if (esNumero(s.deviceMemory) && s.deviceMemory <= 2) return { modo: "respaldo", motivo: "memoria-baja" };
  if (esNumero(s.hardwareConcurrency) && s.hardwareConcurrency <= 2) return { modo: "respaldo", motivo: "pocos-nucleos" };
  // Gama media-baja conocida: se monta, pero sin sombras. Si no se conoce, se monta con sombras y se vigila el tiempo por fotograma.
  const sinSombras = (esNumero(s.deviceMemory) && s.deviceMemory <= 4) || (esNumero(s.hardwareConcurrency) && s.hardwareConcurrency <= 4);
  return { modo: "3d", sinSombras };
}

/** Lee las señales del navegador. Todo lo que no exista queda `undefined` (desconocido). */
export function leerSenales(entorno: { matchMedia?: Window["matchMedia"]; navigator?: Navigator } = globalThis as never): SenalesLienzo {
  const nav = entorno.navigator as (Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number }) | undefined;
  return {
    reducedMotion: !!entorno.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    saveData: nav?.connection?.saveData,
    effectiveType: nav?.connection?.effectiveType,
    deviceMemory: nav?.deviceMemory,
    hardwareConcurrency: nav?.hardwareConcurrency,
  };
}

/** Tiempo medio por fotograma (ms) por encima del cual el equipo no puede con la escena. */
export const UMBRAL_FOTOGRAMA_MS = 40;
export const FOTOGRAMAS_A_MEDIR = 45;

/** true si la media de los intervalos entre fotogramas supera el umbral (≈ menos de 25 fps). */
export function evaluarFotogramas(intervalosMs: readonly number[], umbralMs = UMBRAL_FOTOGRAMA_MS): boolean {
  if (intervalosMs.length === 0) return false;
  const media = intervalosMs.reduce((a, b) => a + b, 0) / intervalosMs.length;
  return media > umbralMs;
}

/** requestIdleCallback con respaldo de setTimeout (Safari no lo tiene). Devuelve la función que cancela. */
export function programarEnInactividad(tarea: () => void, plazoMs = 2000): () => void {
  const g = globalThis as typeof globalThis & {
    requestIdleCallback?: (cb: () => void, opciones?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof g.requestIdleCallback === "function") {
    const id = g.requestIdleCallback(tarea, { timeout: plazoMs });
    return () => g.cancelIdleCallback?.(id);
  }
  const id = setTimeout(tarea, 200);
  return () => clearTimeout(id);
}
