import type { PreguntaAutodiagnostico } from "../contenido/autodiagnostico";

/** Respuesta a una pregunta; ausente = sin contestar. */
export type Respuesta = "si" | "no";
export type Respuestas = Readonly<Record<string, Respuesta | undefined>>;

/**
 * Orientación, no diagnóstico: nunca afirma que la estructura sea segura o insegura.
 * - «sin-resultado»: aún no hay base para orientar (nada contestado, o solo «no» y faltan preguntas).
 * - «recomendada»: al menos una respuesta «sí».
 * - «ninguna»: todas contestadas y ninguna «sí».
 */
export type Orientacion = "sin-resultado" | "recomendada" | "ninguna";

export interface ResultadoAutodiagnostico {
  si: number;
  contestadas: number;
  total: number;
  orientacion: Orientacion;
}

export function evaluarAutodiagnostico(
  preguntas: readonly PreguntaAutodiagnostico[],
  respuestas: Respuestas,
): ResultadoAutodiagnostico {
  const total = preguntas.length;
  let si = 0;
  let contestadas = 0;
  for (const { id } of preguntas) {
    const respuesta = respuestas[id];
    if (respuesta === "si") si += 1;
    if (respuesta === "si" || respuesta === "no") contestadas += 1;
  }
  const orientacion: Orientacion = si > 0 ? "recomendada" : contestadas === total && total > 0 ? "ninguna" : "sin-resultado";
  return { si, contestadas, total, orientacion };
}

/** Texto de WhatsApp con las respuestas dadas. Se arma al enviar; no se guarda en ningún sitio. */
export function mensajeAutodiagnostico(
  introduccion: string,
  preguntas: readonly PreguntaAutodiagnostico[],
  respuestas: Respuestas,
): string {
  const { si, total } = evaluarAutodiagnostico(preguntas, respuestas);
  const lineas = preguntas.map(({ id, texto }, indice) => {
    const respuesta = respuestas[id];
    const valor = respuesta === "si" ? "Sí" : respuesta === "no" ? "No" : "Sin contestar";
    return `${indice + 1}. ${texto} ${valor}`;
  });
  return [introduccion, "", ...lineas, "", `${si} de ${total} respuestas en «sí».`].join("\n");
}
