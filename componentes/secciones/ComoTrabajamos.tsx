import { PasoSimple } from "@/componentes/fichas/PasoSimple";
import { Boton } from "@/componentes/ui/Boton";
import { BotonWhatsApp } from "@/componentes/ui/BotonWhatsApp";
import { Seccion } from "@/componentes/ui/Seccion";
import { mensajesWhatsApp } from "@/config/sitio";
import { idsSecciones, landing } from "@/contenido/landing";

/** Cómo trabajamos (Figma 89:427): cuatro pasos, de la visita técnica a la entrega, y dos acciones. */
export function ComoTrabajamos() {
  const { titulo, bajada, pasos, agendar, verPreguntas } = landing.comoTrabajamos;
  return (
    <Seccion id={idsSecciones.comoTrabajamos} titulo={titulo} bajada={bajada} className="gap-8 lg:gap-12">
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {pasos.map((paso, indice) => (
          <PasoSimple key={paso.titulo} numero={indice + 1} {...paso} />
        ))}
      </ol>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <BotonWhatsApp etiqueta={agendar} mensaje={mensajesWhatsApp.agendarVisita} />
        <Boton href={`#${idsSecciones.preguntas}`} variante="texto">
          {verPreguntas}
        </Boton>
      </div>
    </Seccion>
  );
}
