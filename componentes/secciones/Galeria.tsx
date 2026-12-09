"use client";

import { useState, type CSSProperties } from "react";
import { Foto } from "@/componentes/ui/Foto";
import { Seccion } from "@/componentes/ui/Seccion";
import { categoriasGaleria, galeria, type IdCategoriaGaleria, type ItemGaleria } from "@/contenido/galeria";
import { fotos } from "@/contenido/fotos";
import { idsSecciones } from "@/contenido/landing";
import { etiquetaTodas, filtrarGaleria, type FiltroGaleria } from "@/lib/galeria";
import { cn } from "@/lib/utils";

const TITULO = "Galería de obra";
const BAJADA =
  "Fotos de nuestras obras y visitas técnicas. El ingeniero que diseña también supervisa la construcción: la obra civil y la estructura metálica las ejecuta nuestro equipo.";

/** Alto del tile en escritorio (clases completas para que Tailwind las vea). */
const ALTO: Record<ItemGaleria["altoEscritorio"], string> = {
  260: "lg:h-[260px]",
  300: "lg:h-[300px]",
  360: "lg:h-[360px]",
  420: "lg:h-[420px]",
};

type Filtro = FiltroGaleria<IdCategoriaGaleria>;

const claseFiltro = (activo: boolean) =>
  cn(
    "texto-boton min-h-11 rounded-full border px-[1.125rem] py-2.5 transition-colors",
    activo
      ? "border-fondo-invertido bg-fondo-invertido text-texto-invertido"
      : "border-borde-sutil text-texto-primario hover:border-texto-secundario",
  );

/**
 * Galería de obra (Figma 89:261 escritorio, 130:2 móvil): filtros con aria-pressed y mosaico de 17 fotos.
 * Sin pies de foto, sin texto de ayuda y sin ampliación. El contador de «Todas» sale de la lista.
 * Escritorio: 4 columnas con tiles de 1 o 2 columnas y altos por fila como en Figma; móvil: 2 columnas.
 */
export function Galeria() {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const visibles = filtrarGaleria(galeria, filtro);

  return (
    <Seccion id={idsSecciones.galeria} titulo={TITULO} bajada={BAJADA} estiloTitulo="h2">
      <div role="group" aria-label="Filtrar fotos por categoría" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={filtro === "todas"} onClick={() => setFiltro("todas")} className={claseFiltro(filtro === "todas")}>
          {etiquetaTodas(galeria.length)}
        </button>
        {categoriasGaleria.map(({ id, etiqueta }) => (
          <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className={claseFiltro(filtro === id)}>
            {etiqueta}
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">
        {visibles.length} fotos
      </p>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:items-start lg:gap-4">
        {visibles.map((item, indice) => {
          const datos = fotos[item.foto];
          const doble = item.ancho === "doble";
          return (
            <li key={item.foto} style={{ "--i": Math.min(indice, 8) } as CSSProperties} className={cn("galeria-item aspect-[169/120] lg:aspect-auto", doble && "lg:col-span-2", ALTO[item.altoEscritorio])}>
              <Foto
                foto={"posicion" in item ? { ...datos, posicion: item.posicion } : datos}
                sizes={doble ? "(min-width: 64rem) 50vw, 50vw" : "(min-width: 64rem) 25vw, 50vw"}
                className="size-full rounded-md"
              />
            </li>
          );
        })}
      </ul>
    </Seccion>
  );
}
