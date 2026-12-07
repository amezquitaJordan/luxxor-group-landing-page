/*
 * Archivo: lib/brochure.ts
 * Propósito: Datos de las rutas /brochure y /brochure.pdf (las que llevan los QR impresos).
 * next.config.ts también lo importa: aquí solo van constantes, sin módulos de Node ni de React.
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
const ENTRADILLA = "Ingeniería estructural y vulnerabilidad sísmica en Cali.";
const URL_CANONICA = "https://www.luxxor.com.co/brochure";

export const INTRODUCCION = PDF_DISPONIBLE
  ? `${ENTRADILLA} Descargue el portafolio completo en PDF o escríbanos por WhatsApp.`
  : ENTRADILLA;

const DESCRIPCION = PDF_DISPONIBLE
  ? `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali. Descargue el portafolio en PDF o escríbanos por WhatsApp.`
  : `Brochure de Luxxor Group: ingeniería estructural y vulnerabilidad sísmica en Cali.`;

export const CONTACTO = {
  whatsappUrl: "https://wa.me/573170303333",
  whatsappVisible: "+57 317 030 3333",
  correo: "gerencia@luxxorgroup.com",
  direccion: "Calle 44N #4N-05, La Flora · Cali",
} as const;

export const SERVICIOS = [
  "Evaluación de vulnerabilidad sísmica",
  "Modelado y análisis estructural",
  "Diseño y cálculo estructural",
  "Reforzamiento estructural",
  "Peritaje de siniestros",
] as const;

/** Cifras declaradas por la empresa. */
export const CIFRAS = [
  { cifra: "NSR-10", detalle: "norma sismorresistente" },
  { cifra: "+20", detalle: "proyectos en el suroccidente" },
  { cifra: "130 t", detalle: "de estructura metálica diseñada y montada" },
  { cifra: "3", detalle: "departamentos (Valle, Cauca y Nariño)" },
] as const;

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
