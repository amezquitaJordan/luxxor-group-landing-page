import { Dato } from "@/componentes/ui/Dato";
import { Foto } from "@/componentes/ui/Foto";
import { Seccion } from "@/componentes/ui/Seccion";
import { validar } from "@/config/validar";
import { fotos } from "@/contenido/fotos";
import { idsSecciones, landing } from "@/contenido/landing";

interface DatoCaso {
  cifra: string;
  descripcion: string;
  requiere?: "fotoCubiertaCurva";
}

const SIZES_PRINCIPAL = "(min-width: 1024px) 700px, calc(100vw - 40px)";
const SIZES_SECUNDARIA = "(min-width: 1024px) 344px, calc(50vw - 26px)";

/**
 * Casos de estudio (Figma 89:77, escritorio): tres casos con fotos y texto, el segundo con las columnas
 * invertidas. Dos datos están por validar y se omiten con la bandera apagada (config/validar.ts):
 *  - fotoCubiertaCurva: sin la foto de la cubierta curva ni la cifra «20 t · Coliseo Buenos Aires» que la atribuye.
 * Sin pies de foto: los alt describen lo que se ve.
 */
export function CasosDeEstudio() {
  const { titulo, bajada, casos } = landing.casos;
  return (
    <Seccion id={idsSecciones.casos} titulo={titulo} bajada={bajada} fondo="superficie" className="gap-12 lg:gap-12">
      {casos.map((caso, indice) => {
        const conCubierta = validar.fotoCubiertaCurva;
        const principal = caso.fotoPrincipal === "obraCubiertaCurva" && !conCubierta ? null : caso.fotoPrincipal;
        const datos = (caso.datos as readonly DatoCaso[]).filter((d) => !d.requiere || validar[d.requiere]);
        const invertido = indice % 2 === 1;
        return (
          <article
            key={caso.etiqueta}
            aria-labelledby={`caso-${indice + 1}-titulo`}
            className="flex flex-col gap-6 border-t border-borde-sutil pt-8 lg:flex-row lg:gap-14 lg:pt-12"
          >
            <div className={`flex flex-col gap-3 lg:w-[43.75rem] lg:shrink-0 ${invertido ? "lg:order-2" : ""}`}>
              {principal && <Foto foto={fotos[principal]} sizes={SIZES_PRINCIPAL} className="foto-clip aspect-[7/4] w-full rounded-sm" />}
              {caso.fotosSecundarias.length > 0 && (
                <ul className="grid grid-cols-2 gap-3">
                  {caso.fotosSecundarias.map((id) => (
                    <li key={id}>
                      <Foto foto={fotos[id]} sizes={SIZES_SECUNDARIA} className="foto-clip aspect-[344/220] w-full rounded-sm" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-5 lg:w-[32.75rem] lg:max-w-full lg:flex-1">
              <p className="texto-anotacion text-texto-laton">{caso.etiqueta}</p>
              <h3 id={`caso-${indice + 1}-titulo`} className="texto-h2">
                {caso.titulo}
              </h3>
              {caso.parrafos.map((p) => (
                <p key={p} className="texto-cuerpo text-texto-secundario">
                  {p}
                </p>
              ))}
              {datos.length > 0 && (
                <div className="flex flex-wrap gap-x-8 gap-y-4">
                  {datos.map((d) => (
                    <div key={d.cifra} className="w-[13.75rem] max-w-full">
                      <Dato cifra={d.cifra} descripcion={d.descripcion} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </Seccion>
  );
}
