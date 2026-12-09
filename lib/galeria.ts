/** Lógica pura de la galería: filtrar por categoría y contar. Sin React, para probarla con Vitest. */

/** «todas» o el id de una categoría. */
export type FiltroGaleria<Id extends string = string> = "todas" | Id;

interface ConCategoria {
  readonly categoria: string;
}

/** Devuelve los elementos del filtro; «todas» devuelve todos, en el mismo orden. */
export function filtrarGaleria<T extends ConCategoria>(items: readonly T[], filtro: FiltroGaleria): T[] {
  return filtro === "todas" ? [...items] : items.filter((item) => item.categoria === filtro);
}

/** Cantidad de elementos de una categoría. */
export function contarCategoria(items: readonly ConCategoria[], categoria: string): number {
  return items.filter((item) => item.categoria === categoria).length;
}

/** Etiqueta del filtro «Todas»: el número sale de la lista, nunca se escribe a mano. */
export function etiquetaTodas(total: number): string {
  return `Todas · ${total}`;
}
