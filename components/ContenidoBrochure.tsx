/*
 * Archivo: components/ContenidoBrochure.tsx
 * Propósito: Contenido de /brochure y /brochure/[origen]. Componente de servidor, sin animaciones:
 * la mayoría llega desde un QR, en el móvil.
 */
import { statSync } from "node:fs";
import path from "node:path";
import {
  CIFRAS,
  CONTACTO,
  INTRODUCCION,
  NOMBRE_PDF,
  PDF_DISPONIBLE,
  RUTA_CORTA_PDF,
  SERVICIOS,
} from "@/lib/brochure";

/** Tamaño real del PDF en MB decimales con coma («1,9»). Se calcula al compilar (páginas estáticas). */
function tamanoPdfEnMb(): string {
  const { size } = statSync(path.join(process.cwd(), "public", "descargas", NOMBRE_PDF));
  return (size / 1_000_000).toFixed(1).replace(".", ",");
}

const foco =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-text-primary)]";
const boton = `inline-flex min-h-12 items-center justify-center rounded-sm px-6 py-3 text-base font-semibold ${foco}`;
const enlace = `inline-flex min-h-11 items-center underline underline-offset-4 ${foco}`;
const tituloSeccion = "text-2xl font-bold";

export default function ContenidoBrochure() {
  return (
    // visibility: visible — ThemeProvider oculta la página hasta hidratar; esta debe verse sin esperar al JavaScript.
    <main
      className="min-h-svh bg-[var(--theme-bg-primary)] px-5 py-12 text-[var(--theme-text-primary)]"
      style={{ visibility: "visible" }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-10">
        <header className="flex flex-col gap-5">
          <h1 className="text-4xl font-bold leading-tight">Brochure de Luxxor Group</h1>
          <p className="text-lg leading-relaxed text-[var(--theme-text-secondary)]">{INTRODUCCION}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            {PDF_DISPONIBLE && (
              <a href={RUTA_CORTA_PDF} download={NOMBRE_PDF} className={`${boton} bg-luxxor-gold text-luxxor-dark`}>
                Descargar PDF ({tamanoPdfEnMb()} MB)
              </a>
            )}
            <a
              href={CONTACTO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${boton} border-2 border-[var(--theme-text-primary)]`}
            >
              Escribir por WhatsApp
            </a>
          </div>
        </header>

        <section aria-labelledby="brochure-servicios" className="flex flex-col gap-4">
          <h2 id="brochure-servicios" className={tituloSeccion}>
            Servicios
          </h2>
          <ul className="flex flex-col">
            {SERVICIOS.map((servicio) => (
              <li key={servicio} className="border-t border-[var(--theme-text-secondary)]/30 py-3">
                {servicio}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="brochure-experiencia" className="flex flex-col gap-4">
          <h2 id="brochure-experiencia" className={tituloSeccion}>
            Norma y experiencia
          </h2>
          <ul className="grid grid-cols-2 gap-5">
            {CIFRAS.map(({ cifra, detalle }) => (
              <li key={cifra} className="flex flex-col gap-1">
                <span className="text-3xl font-bold">{cifra}</span>{" "}
                <span className="text-sm text-[var(--theme-text-secondary)]">{detalle}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="brochure-contacto" className="flex flex-col gap-2">
          <h2 id="brochure-contacto" className={tituloSeccion}>
            Contacto
          </h2>
          <address className="flex flex-col items-start not-italic">
            <a href={CONTACTO.whatsappUrl} target="_blank" rel="noopener noreferrer" className={enlace}>
              WhatsApp {CONTACTO.whatsappVisible}
            </a>
            <a href={`mailto:${CONTACTO.correo}`} className={enlace}>
              {CONTACTO.correo}
            </a>
            <span className="py-2">{CONTACTO.direccion}</span>
          </address>
        </section>
      </div>
    </main>
  );
}
