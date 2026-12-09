import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { BotonFlotanteWhatsApp } from "@/componentes/navegacion/BotonFlotanteWhatsApp";
import { ControladorBotonFlotante } from "@/componentes/navegacion/ControladorBotonFlotante";
import { Encabezado } from "@/componentes/navegacion/Encabezado";
import { ProveedorTema } from "@/componentes/tema/ProveedorTema";
import { sitio } from "@/config/sitio";
import { colorNavegador } from "@/config/tema";
import "./globals.css";

// Texto corrido (400 y 600 vienen en un solo archivo variable). Precargada.
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-plex-sans",
});

// Titulares (600): incluye el h1 del hero (LCP). Precargada.
const plexCondensada = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  variable: "--font-plex-condensed",
});

// Cifras (texto-dato, 500): instancia separada y sin precarga.
const plexCondensadaDato = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-plex-condensed-dato",
});

// Anotaciones de plano: sin precarga.
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-plex-mono",
});

/** Producción de Vercel: único entorno indexable. */
const esProduccion = process.env.VERCEL_ENV === "production";

const titulo = `${sitio.nombre} · ${sitio.lema}`;
const descripcion =
  "Evaluación de vulnerabilidad sísmica, diseño y reforzamiento estructural bajo la NSR-10, en Cali y el suroccidente colombiano.";

export const metadata: Metadata = {
  metadataBase: new URL(sitio.url),
  title: titulo,
  description: descripcion,
  // Solo producción (VERCEL_ENV=production) se indexa; las vistas previas y el entorno local, no.
  robots: esProduccion ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: colorNavegador.claro },
    { media: "(prefers-color-scheme: dark)", color: colorNavegador.oscuro },
  ],
};

const variablesFuentes = [plexSans, plexCondensada, plexCondensadaDato, plexMono]
  .map((fuente) => fuente.variable)
  .join(" ");

export default function DisenoRaiz({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: el script de next-themes fija data-theme y color-scheme antes de hidratar.
    <html lang={sitio.idioma} className={variablesFuentes} suppressHydrationWarning>
      <body className="antialiased">
        <ProveedorTema>
          <Encabezado />
          {children}
          {/* Landmark propio: el botón es contenido fijo fuera de <main> y axe exige que esté en una región. */}
          <aside aria-label="Contacto rápido por WhatsApp">
            <BotonFlotanteWhatsApp />
          </aside>
          <ControladorBotonFlotante />
        </ProveedorTema>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
