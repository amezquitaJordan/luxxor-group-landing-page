import { FichaProyecto } from "@/componentes/fichas/FichaProyecto";
import { Seccion } from "@/componentes/ui/Seccion";
import { funciones } from "@/config/sitio";
import { segunBandera, validar } from "@/config/validar";
import { idsSecciones, landing, resolverTexto, type ContenidoLanding } from "@/contenido/landing";

/**
 * Proyectos (Figma 16:462 móvil, 19:387 escritorio): fichas con datos del portafolio, sin foto hasta que
 * el cliente confirme; 2 columnas en md y 3 desde lg.
 */
export function Proyectos() {
  const { titulo, bajada } = landing.proyectos;
  const fichas: ContenidoLanding["proyectos"]["fichas"] = landing.proyectos.fichas;
  return (
    <Seccion id={idsSecciones.proyectos} titulo={titulo} bajada={bajada} fondo="superficie">
      <ul className="flex flex-col gap-5 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {fichas.map((ficha, indice) => (
          <li key={indice}>
            <FichaProyecto
              tipologia={ficha.tipologia}
              titulo={resolverTexto(ficha.titulo, funciones.nombresClientes)}
              dato={ficha.requiere && ficha.datoNeutro ? segunBandera(validar[ficha.requiere], ficha.dato, ficha.datoNeutro) : ficha.dato}
            />
          </li>
        ))}
      </ul>
    </Seccion>
  );
}
