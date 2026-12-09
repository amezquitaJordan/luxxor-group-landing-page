/*
 * Archivo: components/ContenidoBrochure.tsx
 * Propósito: Contenido de /brochure y /brochure/[origen] (Figma 148:372 móvil · 149:363 escritorio, claro y
 * oscuro). Componente de servidor, sin animaciones: la mayoría llega desde un QR, en el móvil.
 * Una sola fuente de contenido: contenido/landing.ts, config/sitio.ts y las banderas de config/validar.ts,
 * las mismas de la landing. El encabezado y el botón flotante vienen del diseño raíz.
 */
import { Credenciales } from "@/componentes/secciones/Credenciales";
import { Contacto } from "@/componentes/secciones/Contacto";
import { PiePagina } from "@/componentes/secciones/PiePagina";
import { PasoSimple } from "@/componentes/fichas/PasoSimple";
import { Boton } from "@/componentes/ui/Boton";
import { BotonWhatsApp } from "@/componentes/ui/BotonWhatsApp";
import { Foto } from "@/componentes/ui/Foto";
import { Seccion, TituloSeccion } from "@/componentes/ui/Seccion";
import { funciones, mensajesWhatsApp } from "@/config/sitio";
import { validar } from "@/config/validar";
import { fotos, type IdFoto } from "@/contenido/fotos";
import { landing, resolverTexto } from "@/contenido/landing";
import { conPeso } from "@/lib/archivos";
import { PDF_DISPONIBLE, RUTA_CORTA_PDF, RUTA_PDF } from "@/lib/brochure";
import { ID_CONTENIDO } from "@/contenido/navegacion";
import { datoPublicable } from "@/lib/proyectos";

/** Las cuatro fotos de obra de Figma 149:470 (sin pies). La de la cubierta curva sigue su bandera. */
const FOTOS_OBRA: { id: IdFoto; requiere?: "fotoCubiertaCurva" }[] = [
  { id: "obraCubiertaCurva", requiere: "fotoCubiertaCurva" },
  { id: "obraCubiertaCerchas" },
  { id: "casoViviendaConstruida" },
  { id: "casaLaderaTerminada" },
];

function BotonDescargar({ className }: { className?: string }) {
  if (!PDF_DISPONIBLE) return null;
  return (
    <Boton href={RUTA_CORTA_PDF} download variante="primario" className={className}>
      {conPeso(landing.brochure.descargar, RUTA_PDF)}
    </Boton>
  );
}

export default function ContenidoBrochure() {
  const { pagina } = landing.brochure;
  const { servicios, metodologia, proyectos, equipo } = landing;
  const fotosVisibles = FOTOS_OBRA.filter((f) => !f.requiere || validar[f.requiere]);

  return (
    <main id={ID_CONTENIDO} tabIndex={-1} className="focus:outline-none">
      {/* Cabecera. La portada del PDF (Figma 154:1110) espera validar.portadaNuevaAprobada. */}
      <Seccion id="brochure-cabecera" tituloPropio className="gap-6 lg:gap-10 lg:py-30">
        <div className="flex max-w-[51rem] flex-col gap-5 lg:gap-6">
          <h1 id="brochure-cabecera-titulo" className="texto-h1">
            {pagina.titulo}
          </h1>
          <p className="texto-cuerpo text-texto-secundario lg:texto-cuerpo-lg">{pagina.introduccion}</p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <BotonDescargar className="w-full sm:w-auto" />
            <BotonWhatsApp
              mensaje={mensajesWhatsApp.general}
              anchoCompleto
              className="justify-center sm:w-auto"
            />
          </div>
        </div>
      </Seccion>

      <Credenciales />

      <Seccion id="servicios" tituloPropio fondo="superficie" className="lg:grid lg:grid-cols-[minmax(0,27.5rem)_minmax(0,47.5rem)] lg:justify-between lg:gap-20">
        <div className="flex flex-col gap-5">
          <TituloSeccion id="servicios">{servicios.titulo}</TituloSeccion>
          <p className="texto-cuerpo text-texto-secundario">{servicios.bajada}</p>
        </div>
        <ul>
          {[
            { titulo: servicios.principal.titulo, detalle: servicios.principal.norma },
            ...servicios.secundarios.map((s) => ({ titulo: s.titulo, detalle: s.entregable })),
          ].map((servicio) => (
            <li key={servicio.titulo} className="flex flex-col gap-1 border-b border-borde-sutil py-5 first:pt-0 lg:py-5">
              <h3 className="texto-h3">{servicio.titulo}</h3>
              <p className="texto-cuerpo text-texto-secundario">{servicio.detalle}</p>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="metodologia" titulo={metodologia.titulo} className="gap-6 lg:gap-12">
        <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-10">
          {metodologia.pasos.map((paso, indice) => (
            <PasoSimple key={paso.titulo} numero={indice + 1} titulo={paso.titulo} descripcion={paso.descripcion} />
          ))}
        </ol>
      </Seccion>

      <Seccion id="obras" tituloPropio fondo="superficie" className="gap-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-20">
        <div className="flex flex-col gap-6">
          <TituloSeccion id="obras" estilo="h2">
            {pagina.obras}
          </TituloSeccion>
          <ul>
            {proyectos.fichas.map((ficha, indice) => {
              const dato = datoPublicable(ficha);
              return (
                <li key={indice} className="flex items-start justify-between gap-4 border-b border-borde-sutil py-5 first:pt-0">
                  <div className="flex flex-col gap-1">
                    <h3 className="texto-h3">{resolverTexto(ficha.titulo, funciones.nombresClientes)}</h3>
                    <p className="texto-cuerpo text-texto-secundario">{dato.descripcion}</p>
                  </div>
                  <span className="texto-h3 shrink-0 text-texto-acento">{dato.cifra}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <ul className="grid grid-cols-2 gap-2 lg:gap-4">
          {fotosVisibles.map((f) => (
            <li key={f.id}>
              <Foto foto={fotos[f.id]} sizes="(min-width: 64rem) 292px, 50vw" className="aspect-[171/128] w-full rounded-sm lg:aspect-[292/220]" />
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="equipo" tituloPropio className="gap-10 lg:grid lg:grid-cols-2 lg:items-start lg:gap-20">
        <div className="flex flex-col gap-6">
          <TituloSeccion id="equipo">{equipo.titulo}</TituloSeccion>
          <ul>
            {equipo.personas.map((persona) => (
              <li key={persona.nombre} className="flex flex-col gap-1.5 border-b border-borde-sutil py-6 first:pt-0">
                <h3 className="texto-h3">{persona.nombre}</h3>
                <p className="texto-cuerpo text-texto-secundario">{persona.rol}</p>
              </li>
            ))}
          </ul>
        </div>
        {PDF_DISPONIBLE && (
          <div className="flex flex-col gap-4">
            <h2 className="texto-h2 lg:texto-h1">{pagina.portafolio.titulo}</h2>
            <div className="flex flex-col gap-4 rounded-md border border-borde-sutil bg-fondo-superficie p-5 lg:p-6">
              <p className="texto-cuerpo text-texto-secundario">{pagina.portafolio.texto}</p>
              <BotonDescargar className="w-full" />
            </div>
          </div>
        )}
      </Seccion>

      <Contacto enBrochure />
      <PiePagina enBrochure />
    </main>
  );
}
