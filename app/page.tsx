import type { Metadata } from "next";
import { CasosDeEstudio } from "@/componentes/secciones/CasosDeEstudio";
import { ComoTrabajamos } from "@/componentes/secciones/ComoTrabajamos";
import { DespuesDeUnSismo } from "@/componentes/secciones/DespuesDeUnSismo";
import { EquipoYBrochure } from "@/componentes/secciones/EquipoYBrochure";
import { Autodiagnostico } from "@/componentes/secciones/Autodiagnostico";
import { Complementarios } from "@/componentes/secciones/Complementarios";
import { Contacto } from "@/componentes/secciones/Contacto";
import { Credenciales } from "@/componentes/secciones/Credenciales";
import { CuandoSeNecesita } from "@/componentes/secciones/CuandoSeNecesita";
import { Ensayos } from "@/componentes/secciones/Ensayos";
import { Galeria } from "@/componentes/secciones/Galeria";
import { Hero } from "@/componentes/secciones/Hero";
import { Metodologia } from "@/componentes/secciones/Metodologia";
import { PiePagina } from "@/componentes/secciones/PiePagina";
import { PreguntasFrecuentes } from "@/componentes/secciones/PreguntasFrecuentes";
import { Proyectos } from "@/componentes/secciones/Proyectos";
import { Servicios } from "@/componentes/secciones/Servicios";
import { OcultarFlotanteMientrasVisible } from "@/componentes/navegacion/OcultarFlotanteMientrasVisible";
import { ID_CONTENIDO } from "@/contenido/navegacion";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Landing (Figma 03 · Landing — Móvil, 15:2): secciones en el orden del diseño. */
export default function Inicio() {
  return (
    <>
      <main id={ID_CONTENIDO} tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Credenciales />
        <Servicios />
        <CasosDeEstudio />
        <CuandoSeNecesita />
        <Autodiagnostico />
        <Metodologia />
        <Ensayos />
        <Galeria />
        <Proyectos />
        <DespuesDeUnSismo />
        <Complementarios />
        <EquipoYBrochure />
        <ComoTrabajamos />
        <PreguntasFrecuentes />
        {/* Con Contacto en pantalla el flotante sobra: la sección tiene su propio botón de WhatsApp. */}
        <OcultarFlotanteMientrasVisible motivo="contacto">
          <Contacto />
        </OcultarFlotanteMientrasVisible>
      </main>
      <PiePagina />
    </>
  );
}
