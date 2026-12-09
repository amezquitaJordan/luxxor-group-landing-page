import type { CSSProperties } from "react";

interface PropsPasoSimple {
  numero: number;
  titulo: string;
  /** Sin detalle (dato por validar apagado) solo se muestran el número y el título. */
  descripcion?: string | null;
}

/** Paso con regla superior (Figma 89:350 y 89:432). Se usa dentro de un <ol>. */
export function PasoSimple({ numero, titulo, descripcion }: PropsPasoSimple) {
  return (
    <li style={{ "--paso": Math.min(numero - 1, 6) } as CSSProperties} className="paso-trazo relative flex flex-col gap-3 border-t-2 border-borde-sutil pt-5">
      <span aria-hidden="true" className="texto-anotacion text-texto-laton">
        {numero}
      </span>
      <h3 className="texto-h3">
        <span className="sr-only">Paso {numero}: </span>
        {titulo}
      </h3>
      {descripcion ? <p className="texto-cuerpo text-texto-secundario">{descripcion}</p> : null}
    </li>
  );
}
