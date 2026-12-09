/**
 * Modelo de la animación del hero (guion aprobado, 22 s en bucle). Funciones puras: dado el tiempo t,
 * devuelven qué hace cada parte de la escena. La escena 3D (componentes/lienzo-3d/escena.ts) y el dibujo
 * de respaldo (RespaldoSvg) leen de aquí, así los dos cuentan lo mismo.
 *
 * ES ILUSTRATIVO, no un análisis: el perfil de desplazamientos es un primer modo aproximado y el límite de
 * deriva está calibrado para que el guion se cumpla (pisos 1 a 3 exceden sin reforzar; todos cumplen con el
 * refuerzo). Los desplazamientos se exageran ×12 y así se rotula en pantalla.
 */

export const PISOS = 8;
export const DURACION = 22;
/** Tras estas vueltas la animación se detiene sola y aparece «Ver de nuevo». */
export const VUELTAS_MAX = 3;
/** Exageración visual de los desplazamientos (rótulo «exagerado ×12»). */
export const FACTOR_EXAGERACION = 12;
/** Con el refuerzo, el movimiento baja a menos de la mitad (guion). */
export const FACTOR_REFUERZO = 0.4;

/** Fases del guion: segundos de inicio y fin. Los textos están en contenido/landing.ts (hero.lienzo.fases). */
export const FASES = [
  { id: "reposo", inicio: 0, fin: 3 },
  { id: "sismo", inicio: 3, fin: 9 },
  { id: "refuerzo", inicio: 9, fin: 13 },
  { id: "sismo-reforzado", inicio: 13, fin: 19 },
  { id: "comparacion", inicio: 19, fin: 22 },
] as const;

/** Fotogramas iniciales que no cuentan para medir el rendimiento (compilación de shaders, primer pintado). */
export const FOTOGRAMAS_A_IGNORAR = 8;

export const ALTO_PISO = 1;
export const ALTURA_TOTAL = PISOS * ALTO_PISO;
/** Deriva de techo supuesta (ilustrativa) como fracción de la altura; sobre ella se aplica la exageración. */
const DERIVA_TECHO_ILUSTRATIVA = 0.009;
/** Desplazamiento visual del techo con amplitud 1 (unidades de la escena). */
export const DESPLAZAMIENTO_TECHO = DERIVA_TECHO_ILUSTRATIVA * ALTURA_TOTAL * FACTOR_EXAGERACION;

/** Primer modo aproximado: u(nivel) = sen(π/2 · nivel/PISOS). Nivel 0 = cimentación; PISOS = techo. */
export const perfilModal = (nivel: number) => Math.sin((Math.PI / 2) * (nivel / PISOS));

/** Deriva relativa de cada piso (1..PISOS) con amplitud 1: diferencia del perfil entre dos niveles. */
export const DERIVA_BASE: readonly number[] = Array.from({ length: PISOS }, (_, i) => perfilModal(i + 1) - perfilModal(i));

/** Límite de deriva (relativo): entre el piso 3 y el 4, de modo que sin reforzar excedan los pisos 1 a 3. */
export const LIMITE_DERIVA = (DERIVA_BASE[2] + DERIVA_BASE[3]) / 2;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const suavizar = (x: number) => clamp01(x) * clamp01(x) * (3 - 2 * clamp01(x));
const desacelerar = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export function indiceFase(t: number): number {
  const i = FASES.findIndex((f) => t >= f.inicio && t < f.fin);
  return i === -1 ? FASES.length - 1 : i;
}

/** Envolvente 0→1→0 de un sismo entre dos instantes: sube en 1 s, sostiene y baja en 1,2 s. */
function envolvente(t: number, inicio: number, fin: number): number {
  return Math.min(suavizar((t - inicio) / 1), suavizar((fin - t) / 1.2));
}

/** Amplitud relativa del movimiento del terreno (0–1; con refuerzo, ≤ FACTOR_REFUERZO). */
export function amplitudSismo(t: number): number {
  const f = FASES;
  if (t >= f[1].inicio && t < f[1].fin) return envolvente(t, f[1].inicio, f[1].fin);
  if (t >= f[3].inicio && t < f[3].fin) return FACTOR_REFUERZO * envolvente(t, f[3].inicio, f[3].fin);
  return 0;
}

/** Oscilación: la estructura reforzada es más rígida, así que oscila más rápido. */
const oscilacion = (t: number) => Math.sin(2 * Math.PI * (t >= FASES[3].inicio ? 2.0 : 1.3) * t);

/** Desplazamiento horizontal (unidades de la escena) de un nivel 0..PISOS en el instante t. */
export function desplazamientoNivel(nivel: number, t: number): number {
  return amplitudSismo(t) * oscilacion(t) * perfilModal(nivel) * DESPLAZAMIENTO_TECHO;
}

/** Forma deformada en el pico del sismo (amplitud relativa dada): se usa en el plano final y en el respaldo. */
export const desplazamientoPico = (nivel: number, amplitud: number) => amplitud * perfilModal(nivel) * DESPLAZAMIENTO_TECHO;

/** Un piso (1..PISOS) excede el límite con la amplitud dada. */
export const excedeLimite = (piso: number, amplitud: number) => amplitud * DERIVA_BASE[piso - 1] > LIMITE_DERIVA;

/** Pisos que exceden el límite sin reforzar (amplitud 1). */
export const PISOS_QUE_EXCEDEN: readonly number[] = Array.from({ length: PISOS }, (_, i) => i + 1).filter((p) => excedeLimite(p, 1));

export interface EstadoEscena {
  fase: number;
  /** Amplitud relativa del terreno (0–1). */
  amplitud: number;
  /** Desplazamiento de los niveles 0..PISOS. */
  desplazamientos: readonly number[];
  /** Por piso 1..PISOS: true = se pinta en rojo (excede). */
  excede: readonly boolean[];
  /** Avance 0–1 de cada riostra y de cada camisa de columna (por piso 1..PISOS). */
  riostras: readonly number[];
  camisas: readonly number[];
  /** Frentes de onda 0–1 (tres, escalonados); 0 = sin onda. */
  ondas: readonly [number, number, number];
  /** Cámara: posición y altura a la que mira. */
  camara: { x: number; y: number; z: number; mirarY: number };
  /** Opacidad 0–1 de las dos deformadas comparadas (plano final). */
  comparacion: number;
}

/** Segundos que tarda cada riostra en armarse, y desfase entre una y la siguiente (fase 3: 9–13 s). */
const RIOSTRA_DURACION = 0.55;
const RIOSTRA_DESFASE = 0.4;
const CAMISA_INICIO = 2.6; // las camisas empiezan tras las riostras
const CAMISA_DURACION = 0.45;
const CAMISA_DESFASE = 0.12;

export function estadoEn(tiempo: number): EstadoEscena {
  const t = ((tiempo % DURACION) + DURACION) % DURACION;
  const fase = indiceFase(t);
  const amplitud = amplitudSismo(t);
  const [, sismo, refuerzo, , comparacion] = FASES;

  const desplazamientos = Array.from({ length: PISOS + 1 }, (_, n) => desplazamientoNivel(n, t));

  // Rojo: en la fase 2 cada piso se pinta al alcanzar el límite (envolvente × deriva), y se queda hasta que
  // su riostra termina de armarse (fase 3). En la fase 4 el refuerzo ya está completo: ninguno excede.
  const envolventeSismo = t >= sismo.inicio && t < sismo.fin ? envolvente(t, sismo.inicio, sismo.fin) : t >= sismo.fin && t < FASES[3].inicio ? 1 : 0;
  const tRefuerzo = t - refuerzo.inicio;
  const riostras = Array.from({ length: PISOS }, (_, i) => {
    if (t >= refuerzo.fin) return 1;
    if (t < refuerzo.inicio) return 0;
    return desacelerar((tRefuerzo - i * RIOSTRA_DESFASE) / RIOSTRA_DURACION);
  });
  const camisas = Array.from({ length: PISOS }, (_, i) => {
    if (t >= refuerzo.fin) return 1;
    if (t < refuerzo.inicio) return 0;
    return desacelerar((tRefuerzo - CAMISA_INICIO - i * CAMISA_DESFASE) / CAMISA_DURACION);
  });
  const excede = Array.from({ length: PISOS }, (_, i) => {
    const piso = i + 1;
    if (t >= FASES[3].inicio) return false;
    if (t >= refuerzo.inicio) return excedeLimite(piso, 1) && riostras[i] < 1;
    return envolventeSismo * DERIVA_BASE[i] > LIMITE_DERIVA;
  });

  // Ondas: llegan desde el borde de la maqueta hacia el edificio durante los primeros 2,6 s del sismo.
  const tOnda = t - sismo.inicio;
  const onda = (retraso: number) => (tOnda < 0 || tOnda > 3.2 ? 0 : clamp01((tOnda - retraso) / 2.2));
  const ondas = [onda(0), onda(0.5), onda(1)] as const;

  // Cámara: se acerca en la fase 1; en la 5 pasa a la vista frontal del plano final.
  const acercar = desacelerar(t / 3);
  const frontal = suavizar((t - comparacion.inicio) / 0.9);
  const camara = {
    x: 6 * (1 - frontal) * (1 - 0.5 * acercar),
    y: 7 - 2 * acercar - 1.2 * frontal,
    z: 26 - 7 * acercar - 0 * frontal + 3 * frontal,
    mirarY: 4,
  };

  return { fase, amplitud, desplazamientos, excede, riostras, camisas, ondas, camara, comparacion: fase === 4 ? suavizar((t - comparacion.inicio) / 0.8) : 0 };
}

/** Vuelta (0, 1, 2…) y tiempo dentro de la vuelta, a partir del tiempo acumulado de reproducción. */
export function vueltaDe(tiempoAcumulado: number): { vuelta: number; t: number } {
  return { vuelta: Math.floor(tiempoAcumulado / DURACION), t: tiempoAcumulado % DURACION };
}
