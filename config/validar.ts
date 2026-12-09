/*
 * Banderas de contenido POR VALIDAR (Sesión 5b). Único lugar donde se enciende un dato que el dueño
 * o el ingeniero todavía no han confirmado. Con la bandera en `false` el dato se omite o se muestra
 * su versión neutra, sin romper el diseño. NO se enciende ninguna sin confirmación escrita.
 *
 * Distinto de `funciones` (config/sitio.ts): aquello depende de una autorización o de una sesión
 * posterior (nombres de clientes, asistente, páginas legales); esto depende de confirmar un dato.
 */

export const validar = {
  /** Año, área y plazo de la vivienda de Arroyo Hondo (Casos de estudio, caso 1). */
  arroyoHondoDatos: false,
  /** Qué obra muestra la foto de la cubierta curva (portada, caso 2 y galería). */
  fotoCubiertaCurva: false,
  /** Alcance de cada uno de los 5 pasos del peritaje (Después de un sismo). */
  peritajeAlcancePasos: false,
  /** Respuesta de «¿Trabajan fuera de Cali?» (cobertura geográfica). */
  faqCobertura: false,
  /** Matrículas profesionales (COPNIA / CPNAA) del equipo. */
  matriculasProfesionales: false,
  /** Pies de foto en la galería de obra. Apagado por decisión del dueño (sin pies en las obras). */
  piesDeFotoGaleria: false,
  /** PortadaBrochure nueva: se enciende cuando el PDF regenerado esté revisado y reemplazado. */
  portadaNuevaAprobada: false,
} as const;

export type NombreValidar = keyof typeof validar;

/** Qué se oculta o se neutraliza con cada bandera apagada (para el reporte al dueño). */
export const efectoSiApagada: Readonly<Record<NombreValidar, string>> = {
  arroyoHondoDatos: "Caso 1 sin año, área ni plazo: solo el texto narrativo del diseño.",
  fotoCubiertaCurva: "Sin la foto de cubierta curva atribuida a una obra concreta (se usa una foto genérica de estructura metálica o ninguna).",
  peritajeAlcancePasos: "Los 5 pasos del peritaje muestran solo el título y la frase general; sin alcance detallado por paso.",
  faqCobertura: "La pregunta «¿Trabajan fuera de Cali?» no se publica.",
  matriculasProfesionales: "Sin línea de matrícula profesional bajo cada integrante del equipo.",
  piesDeFotoGaleria: "Fotos de la galería sin pie de foto ni texto de leyenda.",
  portadaNuevaAprobada: "La tarjeta del brochure no muestra miniatura de la portada (no hay imagen de la primera página del PDF en el repositorio).",
};

/** Elige entre el dato validado y su versión neutra (que puede ser `null` = omitir). */
export function segunBandera<T, N = null>(encendida: boolean, validado: T, neutro: N = null as N): T | N {
  return encendida ? validado : neutro;
}

/** Nombres de las banderas que siguen apagadas. */
export function pendientesDeValidar(estado: Readonly<Record<NombreValidar, boolean>> = validar): NombreValidar[] {
  return (Object.keys(estado) as NombreValidar[]).filter((nombre) => !estado[nombre]);
}
