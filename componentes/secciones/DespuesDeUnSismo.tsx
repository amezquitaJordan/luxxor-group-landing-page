import { PasoSimple } from "@/componentes/fichas/PasoSimple";
import { BotonWhatsApp } from "@/componentes/ui/BotonWhatsApp";
import { Seccion } from "@/componentes/ui/Seccion";
import { mensajesWhatsApp } from "@/config/sitio";
import { validar } from "@/config/validar";
import { idsSecciones, landing } from "@/contenido/landing";

/**
 * Después de un sismo (Figma 89:345): cinco pasos del peritaje y un cierre con WhatsApp. El alcance de
 * cada paso está por validar con el ingeniero (validar.peritajeAlcancePasos): apagada, cada paso muestra
 * solo su título, y la frase general de la bajada hace de resumen.
 */
export function DespuesDeUnSismo() {
  const { titulo, bajada, pasos, cierre, boton } = landing.despuesDeUnSismo;
  return (
    <Seccion id={idsSecciones.despuesDeUnSismo} titulo={titulo} bajada={bajada} className="gap-8 lg:gap-12">
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {pasos.map((paso, indice) => (
          <PasoSimple key={paso.titulo} numero={indice + 1} titulo={paso.titulo} descripcion={validar.peritajeAlcancePasos ? paso.detalle : null} />
        ))}
      </ol>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <p className="texto-h3 lg:max-w-[40rem]">{cierre}</p>
        <BotonWhatsApp etiqueta={boton} mensaje={mensajesWhatsApp.peritaje} className="self-start" />
      </div>
    </Seccion>
  );
}
