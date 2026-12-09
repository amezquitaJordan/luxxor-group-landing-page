import type { IdFoto } from "@/contenido/fotos";

/**
 * Galería de obra (Figma 89:261 escritorio, 130:2 móvil). Textos del Figma de escritorio, que tiene los
 * nombres completos de los filtros; el móvil abrevia dos («En sitio», «Modelado»).
 * Sin pies de foto, sin texto de ayuda y sin ampliación (decisión del dueño: validar.piesDeFotoGaleria).
 */
export const categoriasGaleria = [
  { id: "estructura-obra", etiqueta: "Estructura y obra" },
  { id: "ingenieria-sitio", etiqueta: "Ingeniería en sitio" },
  { id: "diseno-modelado", etiqueta: "Diseño y modelado" },
  { id: "acabados", etiqueta: "Acabados" },
] as const;

export type IdCategoriaGaleria = (typeof categoriasGaleria)[number]["id"];

/** Tamaño en el mosaico de escritorio: «doble» ocupa dos columnas de las cuatro. */
export type AnchoTile = "simple" | "doble";

export interface ItemGaleria {
  /** Clave en contenido/fotos.ts: el texto alternativo y la imagen viven allí. */
  foto: IdFoto;
  categoria: IdCategoriaGaleria;
  ancho: AnchoTile;
  /** Alto del tile en escritorio (px), según la fila de Figma. */
  altoEscritorio: 260 | 300 | 360 | 420;
  /** object-position cuando el recorte de la caja debe conservar una parte concreta. */
  posicion?: string;
}

/**
 * Orden y tamaños de Figma 89:276 (5 filas). La categoría de cada foto es PROPUESTA y está por confirmar
 * con el dueño: una foto pertenece a una sola categoría (el campo `categoria`), así los filtros reparten las 17 sin repetir.
 */
export const galeria = [
  // Fila 1
  { foto: "obraCimentacion", categoria: "estructura-obra", ancho: "doble", altoEscritorio: 420 },
  { foto: "obraEstructuraMetalica", categoria: "estructura-obra", ancho: "simple", altoEscritorio: 420 },
  { foto: "obraEdificioAndamio", categoria: "estructura-obra", ancho: "simple", altoEscritorio: 420 },
  // Fila 2
  { foto: "vulnerabilidad", categoria: "ingenieria-sitio", ancho: "simple", altoEscritorio: 300 },
  { foto: "ensayos", categoria: "ingenieria-sitio", ancho: "simple", altoEscritorio: 300 },
  // obraLadera recortada (1200×1270): en la caja ancha se conserva la losa y la persona con la compactadora.
  { foto: "obraLadera", categoria: "estructura-obra", ancho: "doble", altoEscritorio: 300, posicion: "50% 38%" },
  // Fila 3
  { foto: "obraCubiertaCerchas", categoria: "estructura-obra", ancho: "doble", altoEscritorio: 360 },
  { foto: "obraPorticoTerraza", categoria: "estructura-obra", ancho: "simple", altoEscritorio: 360 },
  { foto: "metodologia", categoria: "ingenieria-sitio", ancho: "simple", altoEscritorio: 360 },
  // Fila 4
  { foto: "renderFachada", categoria: "diseno-modelado", ancho: "simple", altoEscritorio: 260 },
  { foto: "renderCasaModerna", categoria: "diseno-modelado", ancho: "simple", altoEscritorio: 260 },
  { foto: "mobiliario", categoria: "acabados", ancho: "simple", altoEscritorio: 260 },
  // Cocina vertical (1224×1400) en una caja apaisada: se baja el encuadre para conservar la barra y los taburetes.
  { foto: "acabadosCocina", categoria: "acabados", ancho: "simple", altoEscritorio: 260, posicion: "50% 85%" },
  // Fila 5. «Acabados» son interiores, mobiliario y cocina; la casa terminada va en «Estructura y obra».
  { foto: "acabadosMuebleIluminado", categoria: "acabados", ancho: "simple", altoEscritorio: 260 },
  { foto: "acabadosPanelIluminado", categoria: "acabados", ancho: "simple", altoEscritorio: 260 },
  { foto: "casaLaderaTerminada", categoria: "estructura-obra", ancho: "simple", altoEscritorio: 260 },
  { foto: "obraCimentacion2", categoria: "estructura-obra", ancho: "simple", altoEscritorio: 260 },
] as const satisfies readonly ItemGaleria[];
