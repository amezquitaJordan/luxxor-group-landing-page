"use client";

import { useId, useState } from "react";
import { BotonWhatsApp } from "@/componentes/ui/BotonWhatsApp";
import { Seccion } from "@/componentes/ui/Seccion";
import { autodiagnostico } from "@/contenido/autodiagnostico";
import { idsSecciones } from "@/contenido/landing";
import { evaluarAutodiagnostico, mensajeAutodiagnostico, type Respuesta, type Respuestas } from "@/lib/autodiagnostico";

const { titulo, bajada, preguntas, opciones, resultado, etiquetaEnvio, privacidad, mensajeInicial } = autodiagnostico;

/**
 * Autodiagnóstico (Figma 129:2 móvil, 77:832 escritorio): seis preguntas sí/no y una orientación.
 * No guarda nada: las respuestas viven solo en el estado del componente y, al enviar, en el mensaje de WhatsApp.
 * Cada pregunta es un radiogroup de radios nativos (teclado y lector de pantalla); los botones miden 44 px de alto.
 */
export function Autodiagnostico() {
  const prefijo = useId();
  const [respuestas, setRespuestas] = useState<Respuestas>({});
  const { si, total, orientacion } = evaluarAutodiagnostico(preguntas, respuestas);

  const elegir = (id: string, valor: Respuesta) => setRespuestas((previas) => ({ ...previas, [id]: valor }));
  const textoResultado = orientacion === "recomendada" ? resultado.recomendada : resultado.ninguna;

  return (
    <Seccion id={idsSecciones.autodiagnostico} titulo={titulo} bajada={bajada} estiloTitulo="h2" fondo="superficie">
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:items-start lg:gap-14">
        <div className="divide-y divide-borde-sutil overflow-hidden rounded-md border border-borde-sutil">
          {preguntas.map(({ id, texto }) => {
            const nombre = `${prefijo}-${id}`;
            return (
              <div
                key={id}
                role="radiogroup"
                aria-labelledby={`${nombre}-texto`}
                className="flex min-w-0 flex-col gap-2.5 p-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-6 lg:py-5"
              >
                <p id={`${nombre}-texto`} className="texto-cuerpo text-texto-primario">
                  {texto}
                </p>
                <div className="flex gap-2 lg:shrink-0">
                  {(["si", "no"] as const).map((valor) => (
                    <label key={valor} className="relative">
                      <input
                        type="radio"
                        name={nombre}
                        value={valor}
                        checked={respuestas[id] === valor}
                        onChange={() => elegir(id, valor)}
                        className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                      />
                      <span className="texto-boton flex min-h-11 min-w-16 items-center justify-center rounded-sm border border-borde-sutil px-5 text-texto-secundario transition-colors peer-checked:border-texto-acento peer-checked:bg-fondo-elevado peer-checked:text-texto-acento peer-checked:shadow-[inset_0_0_0_1px_var(--color-texto-acento)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-detalle-laton">
                        {opciones[valor]}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Región viva: el resultado se anuncia al cambiar sin mover el foco. */}
        <div role="status" aria-live="polite" className="min-w-0">
          {orientacion !== "sin-resultado" && (
            <div className="flex flex-col gap-3.5 rounded-md border border-borde-sutil bg-fondo-base p-5 lg:gap-5 lg:p-8">
              <p className="texto-anotacion text-texto-laton">
                {si} de {total} respuestas en «sí»
              </p>
              <h3 className="texto-h3">{textoResultado.titulo}</h3>
              <p className="texto-cuerpo text-texto-secundario">{textoResultado.texto}</p>
              <BotonWhatsApp
                etiqueta={etiquetaEnvio}
                mensaje={mensajeAutodiagnostico(mensajeInicial, preguntas, respuestas)}
                className="w-full justify-center whitespace-normal text-center lg:w-auto lg:justify-start lg:text-left"
              />
              <p className="texto-pequeno text-texto-secundario">{privacidad}</p>
            </div>
          )}
        </div>
      </div>
    </Seccion>
  );
}
