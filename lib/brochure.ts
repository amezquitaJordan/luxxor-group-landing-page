/*
 * Archivo: lib/brochure.ts
 * Propósito: Datos de las rutas /brochure y /brochure.pdf (las que llevan los QR impresos).
 * next.config.ts también lo importa: aquí solo van constantes y datos puros, sin módulos de Node ni de React.
 * Los imports son relativos (no «@/…») porque next.config.ts se carga sin el alias de tsconfig.
 */
import type { Metadata } from "next";

/** Punto único de control del PDF: redirección, botón de descarga y textos que lo mencionan. */
export const PDF_DISPONIBLE: boolean = true;

/** Orígenes de los QR impresos. Cualquier otro valor en /brochure/[origen] responde 404. */
export const ORIGENES_BROCHURE = ["tarjeta", "volante", "pendon", "evento", "redes"] as const;

/** URL estable que se comparte y se imprime. */
export const RUTA_CORTA_PDF = "/brochure.pdf";
/** PDF vigente (en public/descargas). Para cambiar de PDF basta con cambiar este nombre. */
export const NOMBRE_PDF = "luxxor-portafolio-2026.pdf";
export const RUTA_PDF = `/descargas/${NOMBRE_PDF}`;

const TITULO = "Brochure | Luxxor Group · Ingeniería estructural en Cali";
const URL_CANONICA = "https://www.luxxor.com.co/brochure";

const DESCRIPCION = PDF_DISPONIBLE
  ? `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali. Descargue el portafolio en PDF o escríbanos por WhatsApp.`
  : `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali.`;

/*
 * Metadatos de /brochure y de sus variantes por origen (todas apuntan al mismo canónico).
 * openGraph y twitter se declaran completos porque Next no los combina con los del layout.
 */
export const METADATOS_BROCHURE: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: URL_CANONICA },
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    url: URL_CANONICA,
    siteName: "Luxxor Group",
    locale: "es_CO",
    type: "website",
  },
  twitter: { card: "summary", title: TITULO, description: DESCRIPCION },
};

/** Texto alternativo de la portada del PDF vigente (página 1, tal cual). */
export const ALT_PORTADA =
  "Portada del portafolio de Luxxor Group: modelo estructural 3D de edificios de varios pisos, el titular «Sabemos cómo se comporta su edificación ante un sismo» y cuatro datos: NSR-10, ensayos, modelo 3D y más de 20 proyectos en el suroccidente.";
