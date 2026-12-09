import { describe, expect, it } from "vitest";
import { autodiagnostico } from "../../contenido/autodiagnostico";
import { evaluarAutodiagnostico, mensajeAutodiagnostico, type Respuestas } from "../../lib/autodiagnostico";

const { preguntas } = autodiagnostico;
const todas = (valor: "si" | "no"): Respuestas => Object.fromEntries(preguntas.map((p) => [p.id, valor]));

describe("evaluarAutodiagnostico", () => {
  it("sin respuestas no da orientación", () => {
    expect(evaluarAutodiagnostico(preguntas, {})).toEqual({ si: 0, contestadas: 0, total: 6, orientacion: "sin-resultado" });
  });

  it("recomienda visita con una sola respuesta «sí», aunque falten preguntas", () => {
    const r = evaluarAutodiagnostico(preguntas, { [preguntas[3].id]: "si" });
    expect(r.orientacion).toBe("recomendada");
    expect(r.si).toBe(1);
    expect(r.contestadas).toBe(1);
  });

  it("solo «no» parciales no dan orientación todavía", () => {
    const r = evaluarAutodiagnostico(preguntas, { [preguntas[0].id]: "no", [preguntas[1].id]: "no" });
    expect(r.orientacion).toBe("sin-resultado");
  });

  it("con las 6 en «no» usa el texto de «ninguna», no uno tranquilizador", () => {
    const r = evaluarAutodiagnostico(preguntas, todas("no"));
    expect(r).toEqual({ si: 0, contestadas: 6, total: 6, orientacion: "ninguna" });
    const { titulo, texto } = autodiagnostico.resultado.ninguna;
    expect(`${titulo} ${texto}`).not.toMatch(/urgencia|segur[ao]|est[eé] bien|est[aá] bien/i);
    expect(texto).toContain("solo orientativo y no reemplaza la revisión de un profesional");
  });

  it("cuenta todas las respuestas «sí»", () => {
    expect(evaluarAutodiagnostico(preguntas, todas("si")).si).toBe(6);
  });

  it("el resultado nunca afirma que la estructura sea segura o insegura", () => {
    const { recomendada, ninguna } = autodiagnostico.resultado;
    for (const t of [recomendada.titulo, recomendada.texto, ninguna.titulo, ninguna.texto]) {
      expect(t).not.toMatch(/quedar[aá] segura|es segura|es insegura|est[aá] en riesgo/i);
    }
  });
});

describe("mensajeAutodiagnostico", () => {
  it("incluye cada pregunta con su respuesta y el conteo", () => {
    const m = mensajeAutodiagnostico("Hola", preguntas, { [preguntas[0].id]: "si", [preguntas[1].id]: "no" });
    expect(m).toContain(`1. ${preguntas[0].texto} Sí`);
    expect(m).toContain(`2. ${preguntas[1].texto} No`);
    expect(m).toContain(`3. ${preguntas[2].texto} Sin contestar`);
    expect(m).toContain("1 de 6 respuestas en «sí».");
    expect(m.startsWith("Hola")).toBe(true);
  });
});
