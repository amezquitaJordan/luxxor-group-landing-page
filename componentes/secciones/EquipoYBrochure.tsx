import { Download } from "lucide-react";
import { Boton } from "@/componentes/ui/Boton";
import { Seccion, TituloSeccion } from "@/componentes/ui/Seccion";
import { conPeso } from "@/lib/archivos";
import { funciones } from "@/config/sitio";
import { archivosDescarga, idsSecciones, landing } from "@/contenido/landing";

/**
 * Equipo y brochure (Figma 89:392): a la izquierda quiénes responden por el proyecto; a la derecha el
 * brochure (con su dirección, «Ver brochure» y el PDF) y la tarjeta de presentación.
 * Sin matrículas profesionales (validar.matriculasProfesionales apagada: la línea no existe en el diseño).
 * Sin miniatura de la portada: la nueva portada está por aprobar (validar.portadaNuevaAprobada) y no hay
 * imagen de la primera página del PDF en el repositorio.
 */
export function EquipoYBrochure() {
  const { titulo, personas } = landing.equipo;
  const { titulo: tituloBrochure, descripcion, direccion, ver, descargar } = landing.brochure;
  const tarjeta = landing.descargas.archivos.find((a) => a.id === "tarjeta");
  return (
    <Seccion
      id={idsSecciones.equipo}
      tituloPropio
      fondo="superficie"
      className="gap-12 lg:grid lg:grid-cols-2 lg:items-start lg:gap-20"
    >
      <div className="flex flex-col gap-6 lg:gap-8">
        <TituloSeccion id={idsSecciones.equipo}>{titulo}</TituloSeccion>
        <ul>
          {personas.map((persona) => (
            <li key={persona.nombre} className="flex flex-col gap-1.5 border-b border-borde-sutil py-6 first:pt-0">
              <h3 className="texto-h3">{persona.nombre}</h3>
              <p className="texto-cuerpo text-texto-secundario">{persona.rol}</p>
            </li>
          ))}
        </ul>
      </div>
      {funciones.descargas && (
        <div className="flex flex-col gap-4 lg:gap-4">
          <h2 className="texto-h2 lg:texto-h1">{tituloBrochure}</h2>
          <div className="flex flex-col gap-4 rounded-md border border-borde-sutil bg-fondo-base p-5 lg:p-6">
            <p className="texto-cuerpo text-texto-secundario">{descripcion}</p>
            <p className="texto-cuerpo-fuerte w-fit rounded-sm bg-fondo-elevado px-3 py-2">{direccion}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Boton href="/brochure">{ver}</Boton>
              <Boton href={archivosDescarga.portafolio} variante="secundario" download>
                {conPeso(descargar, archivosDescarga.portafolio)}
              </Boton>
            </div>
          </div>
          {tarjeta && (
            <a
              href={archivosDescarga.tarjeta}
              download
              className="flex items-center gap-4 rounded-md border border-borde-sutil bg-fondo-base px-6 py-5 hover:bg-fondo-elevado"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="texto-cuerpo-fuerte">{tarjeta.titulo}</span>
                <span className="texto-pequeno text-texto-secundario">{conPeso(tarjeta.detalle, archivosDescarga.tarjeta)}</span>
              </span>
              <Download aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
            </a>
          )}
        </div>
      )}
    </Seccion>
  );
}
