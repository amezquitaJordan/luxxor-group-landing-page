/**
 * Autodiagnóstico (Figma 129:2 móvil, 77:832 escritorio). Un solo juego de textos para todos los tamaños
 * (redacción larga del escritorio en las preguntas 3 a 6).
 */
export interface PreguntaAutodiagnostico {
  id: string;
  texto: string;
}

export const autodiagnostico = {
  titulo: "¿Su edificación necesita un estudio?",
  bajada: "Si contesta «sí» a alguna pregunta, conviene una visita técnica antes de construir, comprar o reparar.",
  preguntas: [
    { id: "antes-2010", texto: "¿Fue construida antes de 2010 o no tiene planos estructurales?" },
    { id: "ampliacion", texto: "¿Va a ampliarla, construir otro piso o cambiarle el uso?" },
    { id: "indispensable", texto: "¿Es un colegio, una clínica u otra edificación indispensable?" },
    { id: "sismo", texto: "¿Tuvo fisuras o daños después del sismo del 10 de agosto de 2026?" },
    { id: "compraventa", texto: "¿Va a comprarla, venderla o financiarla y necesita un concepto técnico?" },
    { id: "reparacion", texto: "¿Debe repararla o presentar una reclamación ante la aseguradora?" },
  ] satisfies readonly PreguntaAutodiagnostico[],
  opciones: { si: "Sí", no: "No" },
  resultado: {
    recomendada: {
      titulo: "Le recomendamos una visita técnica",
      texto: "Sus respuestas indican que la estructura necesita una revisión. Envíenoslas y le respondemos sin compromiso.",
    },
    /*
     * Texto neutro para 0 «sí» (indicado por Jordan, 9-dic-2026; no estaba en Figma). Orientativo: no afirma
     * que la edificación esté bien ni mal. Queda en la lista de contenido neutralizado.
     */
    ninguna: {
      titulo: "Gracias por responder",
      texto:
        "Este autodiagnóstico es solo orientativo y no reemplaza la revisión de un profesional. Si tiene dudas sobre su edificación, escríbanos.",
    },
  },
  etiquetaEnvio: "Enviar mis respuestas por WhatsApp",
  privacidad: "No guardamos sus respuestas: solo se copian en el mensaje de WhatsApp que usted decide enviar.",
  mensajeInicial: "Hola, hice la orientación de «¿Su edificación necesita un estudio?» en el sitio de Luxxor Group.",
} as const;
