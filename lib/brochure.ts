/*
 * Archivo: lib/brochure.ts
 * Propósito: Datos de las rutas /brochure y /brochure.pdf (las que llevan los QR impresos).
 * next.config.ts también lo importa: aquí solo van constantes y datos puros, sin módulos de Node ni de React.
 * Los imports son relativos (no «@/…») porque next.config.ts se carga sin el alias de tsconfig.
 */
import type { Metadata } from "next";
import { enlaceWhatsApp, sitio } from "../config/sitio";
import { landing } from "../contenido/landing";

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
const ENTRADILLA = "Ingeniería estructural y vulnerabilidad sísmica en Cali.";
const URL_CANONICA = "https://www.luxxor.com.co/brochure";

export const INTRODUCCION = PDF_DISPONIBLE
  ? `${ENTRADILLA} Descargue el portafolio completo en PDF o escríbanos por WhatsApp.`
  : ENTRADILLA;

const DESCRIPCION = PDF_DISPONIBLE
  ? `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali. Descargue el portafolio en PDF o escríbanos por WhatsApp.`
  : `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali.`;

/*
 * Contacto, servicios y cifras NO se escriben aquí: salen de config/sitio.ts y contenido/landing.ts
 * (única fuente), para que la página, el PDF y la landing nunca digan cosas distintas.
 */
export const CONTACTO = {
  whatsappUrl: enlaceWhatsApp(),
  whatsappVisible: sitio.contacto.whatsapp.visible,
  correo: sitio.contacto.correo,
  direccion: `${sitio.direccion.calle}, ${sitio.direccion.barrio} · ${sitio.direccion.ciudad}`,
} as const;

export const SERVICIOS: readonly string[] = [
  landing.servicios.principal.titulo,
  ...landing.servicios.secundarios.map((servicio) => servicio.titulo),
];

/** Cifras declaradas por la empresa: las de la versión móvil de Credenciales (las del diseño del brochure). */
export const CIFRAS: readonly { cifra: string; detalle: string }[] = landing.credenciales
  .filter((credencial) => !("soloEscritorio" in credencial && credencial.soloEscritorio))
  .map((credencial) => ({
    cifra: credencial.cifra,
    detalle: typeof credencial.descripcion === "string" ? credencial.descripcion : credencial.descripcion.movil,
  }));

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
