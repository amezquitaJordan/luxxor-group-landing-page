import { PISOS, desplazamientoPico, excedeLimite } from "@/lib/estructura/escena-sismo";

/*
 * Elevación 2D del pórtico de 8 pisos (respaldo del lienzo 3D): el servidor siempre entrega este dibujo y es
 * lo que ven quienes piden menos movimiento, ahorran datos o tienen un equipo lento. Pinta el estado sin
 * reforzar en el pico del sismo de diseño, con el mismo modelo que la animación (lib/estructura/escena-sismo.ts).
 * Colores solo con tokens (clases stroke-*), así sigue al tema.
 */

type Estado = "cumple" | "excede";

const ANCHO = 318;
const ALTO = 216;
const ALTO_PISO = 22;
const BASE_Y = 200;
const COLUMNAS_X = [64, 134, 204, 274] as const;
/** Desplazamiento del techo exagerado para visualizar (px). */
const ESCALA_X = 44; // px por unidad de la escena

const claseTrazo: Record<Estado, string> = {
  cumple: "stroke-grafico-cumple",
  excede: "stroke-grafico-excede",
};

const desplazamiento = (nivel: number) => desplazamientoPico(nivel, 1) * ESCALA_X;
const nivelY = (piso: number) => BASE_Y - piso * ALTO_PISO;

export function RespaldoSvg({ descripcion }: { descripcion: string }) {
  const pisos = Array.from({ length: PISOS }, (_, i) => i + 1);
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      role="img"
      aria-label={descripcion}
      className="h-full w-full"
      fill="none"
      strokeLinecap="round"
    >
      {/* Estructura sin deformar */}
      <g className="stroke-borde-sutil" strokeWidth={1.5} strokeDasharray="4 4">
        {COLUMNAS_X.map((x) => (
          <line key={`f-c-${x}`} x1={x} y1={BASE_Y} x2={x} y2={nivelY(PISOS)} />
        ))}
        {pisos.map((piso) => (
          <line key={`f-v-${piso}`} x1={COLUMNAS_X[0]} y1={nivelY(piso)} x2={COLUMNAS_X[3]} y2={nivelY(piso)} />
        ))}
      </g>

      {/* Estructura deformada: columnas y viga de cada piso con el color de su deriva */}
      {pisos.map((piso) => {
        const abajo = desplazamiento(piso - 1);
        const arriba = desplazamiento(piso);
        const estado: Estado = excedeLimite(piso, 1) ? "excede" : "cumple";
        return (
          <g key={piso} className={claseTrazo[estado]} strokeWidth={2.5}>
            {COLUMNAS_X.map((x) => (
              <line key={x} x1={x + abajo} y1={nivelY(piso - 1)} x2={x + arriba} y2={nivelY(piso)} />
            ))}
            <line x1={COLUMNAS_X[0] + arriba} y1={nivelY(piso)} x2={COLUMNAS_X[3] + arriba} y2={nivelY(piso)} />
          </g>
        );
      })}

      {/* Terreno */}
      <line x1={36} y1={BASE_Y} x2={302} y2={BASE_Y} className="stroke-texto-secundario" strokeWidth={1.5} />
    </svg>
  );
}
