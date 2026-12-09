import type { PropsDato } from "@/componentes/ui/Dato";
import type { ContenidoLanding } from "@/contenido/landing";
import { segunBandera, validar } from "@/config/validar";

type FichaProyecto = ContenidoLanding["proyectos"]["fichas"][number];

/**
 * Dato que se publica de una ficha de proyecto: con la bandera de `requiere` apagada, su `datoNeutro`.
 * La landing y la brochure usan esta misma función, así que ocultan lo mismo.
 */
export function datoPublicable(ficha: FichaProyecto): PropsDato {
  if (!ficha.requiere || !ficha.datoNeutro) return ficha.dato;
  return segunBandera(validar[ficha.requiere], ficha.dato, ficha.datoNeutro);
}
